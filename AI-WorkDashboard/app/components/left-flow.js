/*
---------------------------------------------------------
AI WorkDashboard
Left Topic Flow Component
---------------------------------------------------------
Location:
app/components/left-flow.js
---------------------------------------------------------
*/

const LeftFlow = {

    render(topicFlow)
    {
        const container = document.getElementById("topicFlowList")

        container.innerHTML = ""

        if(!topicFlow || topicFlow.length === 0)
        {
            container.innerHTML = "<p>No topics available</p>"
            return
        }

        topicFlow.forEach((topic, index) =>
        {
            const row = document.createElement("div")

            row.className = "topic-flow-item"

            row.dataset.topicIndex = index

            row.textContent = topic

            container.appendChild(row)
        })
    }

}

export default LeftFlow