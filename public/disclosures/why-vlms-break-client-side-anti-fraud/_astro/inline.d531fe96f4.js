
  // Global script for all Glossary tooltips
  if (!window.glossaryInitialized) {
    window.glossaryInitialized = true;

    function initAllGlossaryTooltips() {
      const glossaryTerms = document.querySelectorAll(".glossary-term");

      glossaryTerms.forEach((termElement) => {
        const tooltipElement =
          termElement.parentElement.querySelector(".glossary-tooltip");

        if (!tooltipElement) return;

        const term = termElement.getAttribute("data-glossary-term");
        const definition = termElement.getAttribute("data-glossary-definition");

        if (!term || !definition) return;

        // Show the tooltip at (x, y), then clamp it into the viewport once its size is known
        const showTooltipAt = (x, y) => {
          tooltipElement.style.display = "block";
          tooltipElement.style.opacity = "1";
          tooltipElement.style.position = "fixed";
          tooltipElement.style.zIndex = "9999";
          tooltipElement.style.pointerEvents = "none";
          tooltipElement.setAttribute("aria-hidden", "false");
          const margin = 8;
          const maxLeft = window.innerWidth - tooltipElement.offsetWidth - margin;
          const maxTop = window.innerHeight - tooltipElement.offsetHeight - margin;
          tooltipElement.style.left = Math.max(margin, Math.min(x, maxLeft)) + "px";
          tooltipElement.style.top = Math.max(margin, Math.min(y, maxTop)) + "px";
        };

        // Pointer: next to the mouse
        const showTooltip = (event) =>
          showTooltipAt(event.clientX + 10, event.clientY + 10);

        // Keyboard focus: under the term itself
        const showTooltipAtTerm = () => {
          const r = termElement.getBoundingClientRect();
          showTooltipAt(r.left, r.bottom + 6);
        };

        const hideTooltip = () => {
          tooltipElement.style.display = "none";
          tooltipElement.style.opacity = "0";
          tooltipElement.setAttribute("aria-hidden", "true");
        };

        // Add events
        termElement.addEventListener("mouseenter", showTooltip);
        termElement.addEventListener("mouseleave", hideTooltip);
        termElement.addEventListener("mousemove", showTooltip);
        termElement.addEventListener("focus", showTooltipAtTerm);
        termElement.addEventListener("blur", hideTooltip);
        termElement.addEventListener("keydown", (event) => {
          if (event.key === "Escape") hideTooltip();
        });
      });
    }

    // Initialize when DOM is ready
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initAllGlossaryTooltips);
    } else {
      initAllGlossaryTooltips();
    }

    // Observe DOM changes for new elements
    if (window.MutationObserver) {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === "childList") {
            mutation.addedNodes.forEach((node) => {
              if (
                node.nodeType === 1 &&
                node.querySelector &&
                node.querySelector(".glossary-term")
              ) {
                initAllGlossaryTooltips();
              }
            });
          }
        });
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }
  }
