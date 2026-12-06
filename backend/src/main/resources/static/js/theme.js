(function () {
    "use strict";

    const STORAGE_KEY = "dsa-theme";
    const root = document.documentElement;

    function readTheme() {
        try {
            const saved = window.localStorage.getItem(STORAGE_KEY);
            return saved === "dark" ? "dark" : "light";
        } catch (_) {
            return "light";
        }
    }

    function chartColors(theme) {
        const dark = theme === "dark";
        const text = dark ? "#d8d4e8" : "#625a70";
        const grid = dark ? "rgba(167, 163, 186, 0.16)" : "rgba(98, 90, 112, 0.12)";
        if (window.Chart) {
            Chart.defaults.color = text;
            Chart.defaults.borderColor = grid;
            if (Chart.defaults.plugins && Chart.defaults.plugins.legend) Chart.defaults.plugins.legend.labels.color = text;
            if (Chart.defaults.plugins && Chart.defaults.plugins.tooltip) {
                Chart.defaults.plugins.tooltip.backgroundColor = dark ? "#242438" : "#30204f";
            Chart.defaults.plugins.tooltip.titleColor = "#ffffff";
            Chart.defaults.plugins.tooltip.bodyColor = "#ffffff";
            Chart.defaults.plugins.tooltip.borderColor = dark ? "#4a4665" : "#30204f";
            }
        }
        if (window.Chart && Chart.instances) {
            Object.values(Chart.instances).forEach((chart) => {
                if (!chart) {
                    return;
                }
                if (chart.config.type === "doughnut" || chart.config.type === "pie") {
                    chart.data.datasets.forEach((dataset) => {
                        dataset.borderColor = dark ? "#1b1b2b" : "#ffffff";
                        dataset.borderWidth = 3;
                    });
                    chart.update("none");
                    return;
                }
                Object.values(chart.options.scales || {}).forEach((scale) => {
                    scale.ticks = Object.assign({}, scale.ticks, { color: text });
                    scale.grid = Object.assign({}, scale.grid, { color: grid });
                    scale.title = Object.assign({}, scale.title, { color: text });
                });
                if (chart.options.plugins && chart.options.plugins.legend) {
                    chart.options.plugins.legend.labels = Object.assign({}, chart.options.plugins.legend.labels, { color: text });
                }
                chart.update("none");
            });
        }
    }

    function applyTheme(theme, persist) {
        const selected = theme === "dark" ? "dark" : "light";
        root.setAttribute("data-theme", selected);
        root.style.colorScheme = selected;

        if (persist) {
            try { window.localStorage.setItem(STORAGE_KEY, selected); } catch (_) { /* Storage can be disabled. */ }
        }

        const isDark = selected === "dark";
        document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
            button.textContent = isDark ? "☾" : "☀";
            button.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
            button.setAttribute("title", `Switch to ${isDark ? "light" : "dark"} mode`);
            button.setAttribute("aria-pressed", String(isDark));
        });
        document.querySelectorAll('input[name="appearanceTheme"]').forEach((input) => {
            input.checked = input.value === selected;
            const option = input.closest(".appearance-option");
            if (option) option.setAttribute("aria-checked", String(input.checked));
        });

        chartColors(selected);
        window.dispatchEvent(new CustomEvent("themeChanged", { detail: { theme: selected } }));
    }

    // Apply the stored preference while parsing the head to avoid a default-theme flash.
    applyTheme(readTheme(), false);

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
            button.addEventListener("click", () => {
                applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
            });
        });
        document.querySelectorAll('input[name="appearanceTheme"]').forEach((input) => {
            input.addEventListener("change", () => {
                if (input.checked) applyTheme(input.value, true);
            });
        });
        applyTheme(readTheme(), false);
    }, { once: true });

    window.DSATheme = { get: () => root.getAttribute("data-theme") || "light", set: (theme) => applyTheme(theme, true) };
}());
