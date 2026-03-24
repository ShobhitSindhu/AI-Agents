/*
---------------------------------------------------------
AI WorkDashboard
Right Panel Component
---------------------------------------------------------
Location:
app/components/right-panel.js
---------------------------------------------------------
*/

import AppState from "../core/app-state.js"

const RightPanel = {

    render(stageData)
    {
        if(!stageData || !stageData.support)
        {
            this.renderEmpty()
            return
        }

        const currentTab = AppState.currentTab
        const tabContent = stageData.support[currentTab]

        if(!tabContent)
        {
            this.renderEmpty()
            return
        }

        this.renderContent(tabContent)
    },


    renderContent(tabContent)
    {
        const titleEl = document.getElementById("supportTitle")
        const textEl = document.getElementById("supportText")

        if(titleEl)
        {
            titleEl.textContent = tabContent.title || ""
        }

        if(textEl)
        {
            textEl.textContent =
                tabContent.text ||
                tabContent.content ||
                tabContent.description ||
                ""
        }
    },


    renderEmpty()
    {
        const titleEl = document.getElementById("supportTitle")
        const textEl = document.getElementById("supportText")

        if(titleEl)
        {
            titleEl.textContent = "No content"
        }

        if(textEl)
        {
            textEl.textContent = "No support content available for this tab."
        }
    }

}

export default RightPanel