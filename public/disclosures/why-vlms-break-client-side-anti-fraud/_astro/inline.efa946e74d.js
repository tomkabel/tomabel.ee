
  // Table 5.3 (paper.md) drawn as log-log lines. Data is tier1_token_cost.json, parsed from the printed rows of
  // the table by web/tools/export_embed_data.py; each point has its own `source`. The tooltip prints only the
  // table's own strings. The table stays in the article next to this figure; the embed supplements it.
  Embed.mount('d3-tier1-token-cost', async (ctx) => {
    const { root } = ctx;
    // Provenance sits in a collapsed "Data and code" disclosure; its text stays in the DOM.
    const provenanceBox = (host) => {
      const box = d3.select(host).append('details').attr('class', 'cs-source');
      box.append('summary').text('Data and code');
      return box.append('p');
    };
    const data = await ctx.data();
    if (!Array.isArray(data.points) || !Array.isArray(data.scenarios)) {
      throw new Error('Expected "scenarios" and "points" in ' + ctx.files[0]);
    }
    const uid = Math.random().toString(36).slice(2, 8);
    const scenarios = data.scenarios;
    const rates = [...new Set(data.points.map((p) => p.rate_limit))].sort((a, b) => a - b);
    const series = scenarios.map((s) => ({
      ...s,
      values: rates.map((r) => data.points.find((p) => p.scenario === s.id && p.rate_limit === r)),
    }));
    if (series.some((s) => s.values.some((v) => !v))) throw new Error('Missing point in ' + ctx.files[0]);
    const ref = data.reference;
    const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    const usdTick = (v) => '$' + (v >= 1 ? String(v) : v.toFixed(Math.round(-Math.log10(v))));
    const lastR = rates[rates.length - 1];
    ctx.describe(
      'Log-log line chart of cost per clearance token in US dollars against the per-device rate limit (' +
      rates.join(', ') + ' tokens per device per origin per day), for ' + series.length + ' scenarios: ' +
      series.map((s) => s.label).join('; ') + '. Cost falls as the rate limit rises in every scenario; at ' +
      lastR + ' the printed values are ' + series.map((s) => s.label + ' ' + s.values[s.values.length - 1].text).join('; ') +
      '. A dashed line marks ' + ref.label + ' (' + usdTick(ref.usd) + '). The same values are in the table that follows.');

    const svg = d3.select(root).append('div').attr('class', 'plot')
      .attr('tabindex', 0).attr('role', 'group')
      .attr('aria-label', 'Chart of Table 5.3. Use the left and right arrow keys to read each rate limit.')
      .append('svg');
    const plot = d3.select(root).select('.plot');
    const gGrid = svg.append('g').attr('class', 'grid');
    const gx = svg.append('g').attr('class', 'axis');
    const gy = svg.append('g').attr('class', 'axis');
    const refLine = svg.append('line').attr('class', 'ref-line');
    const refLabel = svg.append('text').attr('class', 'ref-label');
    const gLines = svg.append('g');
    const gDots = svg.append('g');
    const gLabels = svg.append('g');
    const xTitle = svg.append('text').attr('class', 'axis-label').attr('text-anchor', 'end');
    const yTitle = svg.append('text').attr('class', 'axis-label');
    const rule = svg.append('line').attr('class', 'hover-rule').style('opacity', 0);
    const overlay = svg.append('rect').attr('fill', 'transparent');
    const legend = d3.select(root).append('div').attr('class', 'legend');
    const tip = d3.select(root).append('div').attr('class', 'd3-tooltip').attr('aria-hidden', 'true');
    provenanceBox(root).html(
      'Source: <code>' + escapeHtml(ctx.files[0].split('/').pop()) + '</code>, the printed rows of Table 5.3 in <code>paper.md</code>. ' +
      'The rows are checked verbatim by <code>make numbers</code> (<code>analysis/cost_model.py</code>, from <code>analysis/params.json</code>). ' +
      'The dashed line is the one-cent threshold named in the text, not a table cell.');

    const x = d3.scaleLog().domain([rates[0], lastR]);
    const allUsd = data.points.map((p) => p.usd).concat([ref.usd]);
    const y = d3.scaleLog().domain([d3.min(allUsd) / 2, d3.max(allUsd) * 2]);
    const yTicks = d3.range(Math.ceil(Math.log10(y.domain()[0])), Math.floor(Math.log10(y.domain()[1])) + 1).map((e) => Math.pow(10, e));
    let active = null;
    let geom = null;

    function show(idx, cx, cy) {
      active = idx;
      const g = geom; if (!g) return;
      rule.attr('x1', x(rates[idx])).attr('x2', x(rates[idx])).attr('y1', g.top).attr('y2', g.top + g.innerH).style('opacity', 1);
      gDots.selectAll('circle').attr('r', (d) => (d.i === idx ? 5.5 : 3.5));
      const colors = g.color;
      tip.html(`<div><b>R = ${rates[idx]}</b> tokens/device/origin/day</div>` + series.map((s) =>
        `<div><span class="swatch" style="background:${colors.get(s.id)}"></span>${escapeHtml(s.label)}: <b>${escapeHtml(s.values[idx].text)}</b></div>`).join(''));
      const w = tip.node().offsetWidth; const h = tip.node().offsetHeight;
      const px = cx == null ? x(rates[idx]) + plot.node().offsetLeft : cx;
      const py = cy == null ? g.top + 8 : cy;
      const left = Math.max(0, Math.min(px + 12, root.clientWidth - w - 4));
      tip.style('transform', `translate(${left}px, ${Math.max(0, py + 12 + h > g.height ? py - h - 12 : py + 12)}px)`).style('opacity', 1);
    }
    function hide() {
      active = null;
      rule.style('opacity', 0);
      tip.style('opacity', 0);
      gDots.selectAll('circle').attr('r', 3.5);
    }

    plot.on('keydown', (event) => {
      let i = active;
      if (event.key === 'ArrowRight') i = i == null ? 0 : Math.min(rates.length - 1, i + 1);
      else if (event.key === 'ArrowLeft') i = i == null ? 0 : Math.max(0, i - 1);
      else if (event.key === 'Escape') { hide(); return; }
      else return;
      event.preventDefault();
      show(i);
    }, { signal: ctx.signal });
    plot.on('blur', hide);

    return ({ width }) => {
      const narrow = width < 520;
      const margin = { top: 22, right: narrow ? 14 : 190, bottom: 48, left: 58 };
      const height = Math.max(280, Math.min(400, Math.round(width * 0.5)));
      const innerW = width - margin.left - margin.right;
      const innerH = height - margin.top - margin.bottom;
      const palette = ctx.colors('categorical', series.length);
      const color = new Map(series.map((s, i) => [s.id, palette[i]]));
      geom = { top: margin.top, innerH, height, color };

      svg.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);
      x.range([margin.left + 8, margin.left + innerW]);
      y.range([margin.top + innerH, margin.top]);

      gGrid.attr('transform', `translate(${margin.left},0)`)
        .call(d3.axisLeft(y).tickValues(yTicks).tickSize(-innerW).tickFormat(''));
      gx.attr('transform', `translate(0,${margin.top + innerH})`)
        .call(d3.axisBottom(x).tickValues(rates).tickFormat(d3.format('d')).tickSizeOuter(0));
      gy.attr('transform', `translate(${margin.left},0)`)
        .call(d3.axisLeft(y).tickValues(yTicks).tickFormat(usdTick).tickSizeOuter(0));
      xTitle.attr('x', margin.left + innerW).attr('y', height - 6)
        .text(data.x_label.replace(/^Rate limit \((.*)\)$/, 'Per-device rate limit R ($1), log scale'));
      yTitle.attr('x', 0).attr('y', 10).text('Cost per clearance token (USD, log scale)');

      refLine.attr('x1', margin.left).attr('x2', margin.left + innerW).attr('y1', y(ref.usd)).attr('y2', y(ref.usd));
      refLabel.attr('x', margin.left + 6).attr('y', y(ref.usd) - 5).text(`${ref.label} (${usdTick(ref.usd)})`);

      const line = d3.line().x((d) => x(d.rate_limit)).y((d) => y(d.usd));
      gLines.selectAll('path').data(series, (s) => s.id).join('path')
        .attr('class', 'line').attr('stroke', (s) => color.get(s.id)).attr('d', (s) => line(s.values));
      gDots.selectAll('circle').data(series.flatMap((s) => s.values.map((v, i) => ({ ...v, i, id: s.id }))), (d) => d.id + d.rate_limit)
        .join('circle').attr('class', 'dot').attr('r', 3.5)
        .attr('cx', (d) => x(d.rate_limit)).attr('cy', (d) => y(d.usd)).attr('fill', (d) => color.get(d.id));

      // Direct labels right of the last point, pushed apart; a legend replaces them on narrow screens.
      const labels = narrow ? [] : series
        .map((s) => ({ s, y: y(s.values[s.values.length - 1].usd) })).sort((a, b) => a.y - b.y);
      for (let i = 1; i < labels.length; i++) labels[i].y = Math.max(labels[i].y, labels[i - 1].y + 15);
      const over = labels.length ? labels[labels.length - 1].y - (margin.top + innerH) : 0;
      if (over > 0) labels.forEach((l) => { l.y -= over; });
      gLabels.selectAll('text').data(labels, (l) => l.s.id).join('text')
        .attr('class', 'series-label').attr('x', margin.left + innerW + 10).attr('y', (l) => l.y).attr('dy', '0.35em')
        .style('fill', (l) => ctx.labelColor(color.get(l.s.id))).text((l) => l.s.label);
      legend.style('display', narrow ? 'flex' : 'none')
        .html(series.map((s) => `<span class="item"><span class="swatch" style="background:${color.get(s.id)}"></span>${escapeHtml(s.label)}</span>`).join(''));

      overlay.attr('x', margin.left).attr('y', margin.top).attr('width', innerW + 8).attr('height', innerH)
        .on('pointermove', (event) => {
          const [px, py] = d3.pointer(event, root);
          const [sx] = d3.pointer(event, svg.node());
          let best = 0;
          rates.forEach((r, i) => { if (Math.abs(x(r) - sx) < Math.abs(x(rates[best]) - sx)) best = i; });
          show(best, px, py);
        })
        .on('pointerleave', hide);
      if (active != null) show(active);
    };
  });
