// daten laden
d3.csv("Electric_Vehicle_Population_Data.csv").then(data => {

    // nach "Make" gruppieren und Einträge zählen/sortieren
    const entries = Array.from(
        d3.rollup(data, v => v.length, d => d.Make),
        ([make, count]) => ({ make, count })
    )
        .sort((a, b) => b.count - a.count);

    // top 15 behalten und rest gruppieren
    const topN = 15;
    const top = entries.slice(0, topN);
    const other = entries.slice(topN);
    const restSum = d3.sum(other, d => d.count);
    top.push({ make: "OTHER", count: restSum });

    // dimensionen setzen
    const margin = { top: 40, right: 20, bottom: 100, left: 60 };
    const width = 800 - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    // SVG-Container erstellen
    const svg = d3.select("#chart")
        .append("svg")
        .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // x-achse
    const x = d3.scaleBand()
        .domain(top.map(d => d.make))
        .range([0, width])
        .padding(0.2);

    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "rotate(-45)")
        .style("text-anchor", "end");

    svg.append("text")
        .attr("class", "axis-title")
        .attr("x", width / 2)
        .attr("y", height + 80)
        .attr("text-anchor", "middle")
        .text("Hersteller");

    // y-achse
    const y = d3.scaleLinear()
        .domain([0, d3.max(top, d => d.count)])
        .nice()
        .range([height, 0]);

    svg.append("g")
        .call(d3.axisLeft(y));

    svg.append("text")
        .attr("class", "axis-title")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2)
        .attr("y", -50)
        .attr("text-anchor", "middle")
        .text("Anzahl registrierter Fahrzeuge");

    // Tooltip-Div erstellen
    const tooltip = d3.select("body")
        .append("div")
        .attr("class", "tooltip");

    svg.selectAll(".bar")
        .data(top)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.make))
        .attr("y", d => y(d.count))
        .attr("width", x.bandwidth())
        .attr("height", d => height - y(d.count))
        .on("mouseover", (event, d) => {
            tooltip
                .html(`<strong>${d.make}</strong><br/>${d.count.toLocaleString()} Fahrzeuge`)
                .style("left", `${event.pageX + 10}px`)
                .style("top", `${event.pageY - 28}px`)
                .transition().duration(100).style("opacity", 1);
        })
        .on("mousemove", event => {
            tooltip
                .style("left", `${event.pageX + 10}px`)
                .style("top", `${event.pageY - 28}px`);
        })
        .on("mouseout", () => {
            tooltip.transition().duration(200).style("opacity", 0);
        });
});

