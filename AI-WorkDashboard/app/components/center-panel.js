/*
---------------------------------------------------------
AI WorkDashboard
Center Panel Component
---------------------------------------------------------
Location:
app/components/center-panel.js
---------------------------------------------------------
*/

const CenterPanel = {

    render(stageData)
    {
        if(!stageData) return

        this.renderTitle(stageData)
        this.renderMeaning(stageData)
        this.renderImportance(stageData)
        this.renderSubtopics(stageData)
    },


    renderTitle(stageData)
    {
        document.getElementById("stageTitle").textContent =
            stageData.title || ""

        document.getElementById("stageIntro").textContent =
            stageData.intro || ""
    },


    renderMeaning(stageData)
    {
        document.getElementById("conceptMeaning").textContent =
            stageData.meaning || ""
    },


    renderImportance(stageData)
    {
        document.getElementById("conceptImportance").textContent =
            stageData.importance || ""
    },


    renderSubtopics(stageData)
    {
        const container = document.getElementById("subtopicTags")

        container.innerHTML = ""

        if(!stageData.subtopics) return

        stageData.subtopics.forEach(topic =>
        {
            const tag = document.createElement("span")

            tag.className = "subtopic-tag"

            tag.textContent = topic

            container.appendChild(tag)
        })
    }

}

export default CenterPanel