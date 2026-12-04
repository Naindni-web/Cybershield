
const scanButton = document.getElementById("scanButton");
const urlInput = document.getElementById("urlInput");
const result = document.getElementById("result");

let latestReport = null;

const HISTORY_KEY = "cybershield_history";

// --------------------------------
// ELEMENT CREATION
// --------------------------------

function makeElement(tag, className, content) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (content !== undefined && content !== null) {
        element.textContent = String(content);
    }

    return element;
}

// --------------------------------
// RISK COLOR
// --------------------------------

function getRiskColor(score) {
    if (score >= 50) return "#ef5350";
    if (score >= 20) return "#f0ad4e";
    return "#36d6b5";
}

// --------------------------------
// HISTORY MANAGEMENT
// --------------------------------

function getHistory() {
    try {
        return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch {
        return [];
    }
}

function saveHistory(item) {
    const history = getHistory();

    history.unshift(item);

    localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(history.slice(0, 10))
    );

    renderHistory();
}

// --------------------------------
// URL SCANNING
// --------------------------------

async function scanURL() {
    const input = urlInput.value.trim();

    if (!input) {
        result.classList.remove("hidden");
        result.style.display = "block";
        result.replaceChildren(
            makeElement("p", "error-title", "Please enter a website URL.")
        );
        return;
    }

    scanButton.disabled = true;
    scanButton.textContent = "Scanning...";

    result.classList.remove("hidden");
    result.style.display = "block";

    result.replaceChildren(
        makeElement(
            "p",
            "scan-loading",
            "Analyzing URL with CyberShield..."
        )
    );

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/scan",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    url: input
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Unable to scan URL."
            );
        }

        latestReport = {
            ...data,
            scanned_at: new Date().toLocaleString()
        };

        saveHistory(latestReport);
        displayResult(latestReport);

    } catch (error) {
        result.replaceChildren(
            makeElement("h3", "error-title", "Scan Failed"),
            makeElement(
                "p",
                "",
                error.message || "Something went wrong."
            ),
            makeElement(
                "p",
                "",
                "Please check whether the CyberShield backend is running."
            )
        );

    } finally {
        scanButton.disabled = false;
        scanButton.textContent = "Scan URL →";
    }
}

// --------------------------------
// PROFESSIONAL RESULT DASHBOARD
// --------------------------------

function displayResult(data) {
    result.classList.remove("hidden");
    result.style.display = "block";
    result.replaceChildren();

    const score = Math.max(
        0,
        Math.min(100, Number(data.risk_score) || 0)
    );

    const color = getRiskColor(score);
    const level = data.risk_level || "Unknown";

    const indicators = Array.isArray(data.risk_indicators)
        ? data.risk_indicators
        : [];

    const riskDetails = Array.isArray(data.risk_details)
        ? data.risk_details
        : [];

    const checks = data.checks_performed || 0;

    // Main heading

    const heading = makeElement(
        "h2",
        "result-heading",
        "Security Analysis Report"
    );

    const status = makeElement(
        "span",
        "risk-status",
        `${level} Risk`
    );

    status.style.borderColor = color;
    status.style.color = color;

    // Dashboard container

    const dashboard = makeElement(
        "div",
        "cyber-dashboard"
    );

    dashboard.style.cssText = `
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
        gap: 18px;
        margin: 24px 0;
    `;

    // Circular risk score card

    const scoreCard = makeElement(
        "div",
        "risk-detail-card"
    );

    scoreCard.style.cssText = `
        padding: 22px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        min-height: 230px;
    `;

    const circle = makeElement(
        "div",
        "risk-circle"
    );

    circle.style.cssText = `
        width: 145px;
        height: 145px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: conic-gradient(
            ${color} ${score * 3.6}deg,
            rgba(255,255,255,0.08) 0deg
        );
        margin: 16px auto;
        position: relative;
    `;

    const innerCircle = makeElement(
        "div",
        "risk-circle-inner"
    );

    innerCircle.style.cssText = `
        width: 116px;
        height: 116px;
        border-radius: 50%;
        background: #0b1424;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
    `;

    const scoreNumber = makeElement(
        "strong",
        "",
        score
    );

    scoreNumber.style.cssText = `
        font-size: 36px;
        color: ${color};
    `;

    const scoreLabel = makeElement(
        "small",
        "",
        "OUT OF 100"
    );

    scoreLabel.style.color = "#9caec5";

    innerCircle.append(scoreNumber, scoreLabel);
    circle.appendChild(innerCircle);

    scoreCard.append(
        makeElement("h3", "", "Overall Risk Score"),
        circle,
        makeElement("p", "", `${level} Risk Detected`)
    );

    // Statistics card creator

    function createStatCard(title, value, description) {
        const card = makeElement(
            "div",
            "risk-detail-card"
        );

        card.style.cssText = `
            padding: 24px;
            min-height: 145px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 12px;
        `;

        const titleElement = makeElement(
            "p",
            "",
            title
        );

        titleElement.style.color = "#9caec5";

        const valueElement = makeElement(
            "strong",
            "",
            value
        );

        valueElement.style.cssText = `
            font-size: 28px;
            color: #43d9c2;
        `;

        const descriptionElement = makeElement(
            "small",
            "",
            description
        );

        descriptionElement.style.color = "#9caec5";

        card.append(
            titleElement,
            valueElement,
            descriptionElement
        );

        return card;
    }

    // Overview card

    const overviewCard = makeElement(
        "div",
        "risk-detail-card"
    );

    overviewCard.style.cssText = `
        padding: 24px;
        min-height: 145px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 13px;
    `;

    overviewCard.append(
        makeElement("h3", "", "Scan Overview"),
        makeElement("p", "", `Risk Level: ${level}`),
        makeElement("p", "", `Security Checks: ${checks}`),
        makeElement("p", "", `Warnings: ${indicators.length}`)
    );

    dashboard.append(
        scoreCard,
        overviewCard,
        createStatCard(
            "Security Checks",
            checks,
            "Checks performed by scanner"
        ),
        createStatCard(
            "Detected Warnings",
            indicators.length,
            "Configured warning indicators"
        )
    );

    // Website information

    const details = makeElement(
        "div",
        "result-details"
    );

    details.append(
        makeElement(
            "p",
            "",
            `Website: ${data.url || "Not available"}`
        ),
        makeElement(
            "p",
            "",
            `Risk Level: ${level}`
        ),
        makeElement(
            "p",
            "",
            `Analysis Type: ${data.analysis_type || "Heuristic URL Analysis"}`
        ),
        makeElement(
            "p",
            "",
            `Checks Performed: ${checks}`
        ),
        makeElement(
            "p",
            "",
            `Scan Date: ${data.scanned_at || new Date().toLocaleString()}`
        )
    );

    // Detected warnings

    const warningSection = makeElement(
        "section",
        "warning-section"
    );

    const warningTitle = makeElement(
        "h3",
        "",
        "Detected Security Indicators"
    );

    const warningList = makeElement(
        "ul",
        "warning-list"
    );

    if (indicators.length > 0) {
        indicators.forEach(warning => {
            warningList.appendChild(
                makeElement(
                    "li",
                    "",
                    String(warning)
                )
            );
        });
    } else {
        warningList.appendChild(
            makeElement(
                "li",
                "",
                "No configured warning patterns detected."
            )
        );
    }

    warningSection.append(
        warningTitle,
        warningList
    );

    // Detailed risk breakdown

    const breakdown = makeElement(
        "section",
        "risk-breakdown"
    );

    breakdown.appendChild(
        makeElement(
            "h3",
            "",
            "Why Was This URL Flagged?"
        )
    );

    if (riskDetails.length > 0) {
        riskDetails.forEach(item => {
            const card = makeElement(
                "div",
                "risk-detail-card"
            );

            const top = makeElement(
                "div",
                "risk-detail-top"
            );

            const indicatorName = makeElement(
                "strong",
                "",
                item.indicator || "Security Indicator"
            );

            const points = makeElement(
                "span",
                "points-badge",
                `+${Number(item.points) || 0} points`
            );

            top.append(
                indicatorName,
                points
            );

            const explanation = makeElement(
                "p",
                "",
                item.explanation || "No explanation available."
            );

            card.append(
                top,
                explanation
            );

            breakdown.appendChild(card);
        });
    } else {
        breakdown.appendChild(
            makeElement(
                "p",
                "",
                "No configured warning indicators were detected."
            )
        );
    }

    // Disclaimer

    const disclaimer = makeElement(
        "p",
        "report-disclaimer",
        data.disclaimer ||
        "This scanner uses heuristic analysis. Results do not guarantee website safety."
    );

    // Download report button

    const reportButton = makeElement(
        "button",
        "download-report",
        "↓ Download Security Report"
    );

    reportButton.type = "button";

    reportButton.addEventListener(
        "click",
        downloadReport
    );

    // Display all sections

    result.append(
        heading,
        status,
        dashboard,
        details,
        warningSection,
        breakdown,
        reportButton,
        disclaimer
    );
}

// --------------------------------
// SCAN HISTORY
// --------------------------------

function renderHistory() {
    let panel = document.getElementById("historyPanel");

    if (!panel) {
        panel = makeElement(
            "section",
            "history-panel"
        );

        panel.id = "historyPanel";

        result.insertAdjacentElement(
            "afterend",
            panel
        );
    }

    panel.replaceChildren();

    const header = makeElement(
        "div",
        "history-header"
    );

    header.appendChild(
        makeElement(
            "h2",
            "",
            "Recent Scan History"
        )
    );

    const clearButton = makeElement(
        "button",
        "clear-history",
        "Clear History"
    );

    clearButton.type = "button";

    clearButton.addEventListener("click", () => {
        localStorage.removeItem(HISTORY_KEY);
        latestReport = null;
        renderHistory();
    });

    header.appendChild(clearButton);
    panel.appendChild(header);

    const history = getHistory();

    if (!history.length) {
        panel.appendChild(
            makeElement(
                "p",
                "",
                "No previous scans yet."
            )
        );

        return;
    }

    history.forEach(item => {
        const entry = makeElement(
            "div",
            "history-entry"
        );

        const info = makeElement(
            "div",
            "history-info"
        );

        info.append(
            makeElement("strong", "", item.url),
            makeElement("small", "", item.scanned_at)
        );

        const score = makeElement(
            "span",
            "history-score",
            `${item.risk_level} · ${item.risk_score}/100`
        );

        const viewButton = makeElement(
            "button",
            "view-scan",
            "View"
        );

        viewButton.type = "button";

        viewButton.addEventListener("click", () => {
            latestReport = item;
            urlInput.value = item.url;

            displayResult(item);

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });

        entry.append(
            info,
            score,
            viewButton
        );

        panel.appendChild(entry);
    });
}

// --------------------------------
// DOWNLOAD SECURITY REPORT
// --------------------------------

function downloadReport() {
    if (!latestReport) {
        return;
    }

    const report = latestReport;

    const indicators = Array.isArray(report.risk_indicators)
        ? report.risk_indicators
        : [];

    const riskDetails = Array.isArray(report.risk_details)
        ? report.risk_details
        : [];

    const lines = [
        "CYBERSHIELD",
        "SECURITY ANALYSIS REPORT",
        "========================================",
        "",
        `Website: ${report.url}`,
        `Scan Date: ${report.scanned_at}`,
        `Risk Score: ${report.risk_score}/100`,
        `Risk Level: ${report.risk_level}`,
        `Warnings Found: ${indicators.length}`,
        `Analysis Type: ${report.analysis_type || "Heuristic URL Analysis"}`,
        `Checks Performed: ${report.checks_performed || 0}`,
        "",
        "DETECTED INDICATORS",
        "----------------------------------------"
    ];

    if (riskDetails.length > 0) {
        riskDetails.forEach((item, index) => {
            lines.push(
                `${index + 1}. ${item.indicator}`,
                `Points: +${item.points}`,
                `Explanation: ${item.explanation}`,
                ""
            );
        });

    } else if (indicators.length > 0) {
        indicators.forEach((item, index) => {
            lines.push(
                `${index + 1}. ${item}`
            );
        });

    } else {
        lines.push(
            "No configured warning patterns detected."
        );
    }

    lines.push(
        "",
        "DISCLAIMER",
        "----------------------------------------",
        report.disclaimer || "Heuristic analysis only. No safety guarantee.",
        "",
        "CyberShield - Advanced URL Security Scanner"
    );

    const blob = new Blob(
        [lines.join("\n")],
        {
            type: "text/plain;charset=utf-8"
        }
    );

    const downloadURL = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = downloadURL;
    link.download = "CyberShield-Security-Report.txt";

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(downloadURL);
    }, 1000);
}

// --------------------------------
// EVENT LISTENERS
// --------------------------------

scanButton.addEventListener(
    "click",
    scanURL
);

urlInput.addEventListener(
    "keydown",
    event => {
        if (event.key === "Enter") {
            scanURL();
        }
    }
);

// --------------------------------
// LOAD SAVED HISTORY
// --------------------------------

renderHistory();
