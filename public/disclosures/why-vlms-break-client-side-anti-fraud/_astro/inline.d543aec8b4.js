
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

        // Fonction pour afficher le tooltip au niveau de la souris
        const showTooltip = (event) => {
          tooltipElement.style.display = "block";
          tooltipElement.style.opacity = "1";
          tooltipElement.style.position = "fixed";
          tooltipElement.style.top = event.clientY + 10 + "px";
          tooltipElement.style.left = event.clientX + 10 + "px";
          tooltipElement.style.zIndex = "9999";
          tooltipElement.style.pointerEvents = "none";
        };

        const hideTooltip = () => {
          tooltipElement.style.display = "none";
          tooltipElement.style.opacity = "0";
        };

        // Add events
        termElement.addEventListener("mouseenter", showTooltip);
        termElement.addEventListener("mouseleave", hideTooltip);
        termElement.addEventListener("mousemove", showTooltip);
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
