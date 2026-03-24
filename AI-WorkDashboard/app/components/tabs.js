/*
---------------------------------------------------------
AI WorkDashboard
Support Tabs Component
---------------------------------------------------------
Location:
app/components/tabs.js
---------------------------------------------------------
*/

import AppState from "../core/app-state.js"

const Tabs = {

    initialize(onTabChange)
    {
        const tabs = document.querySelectorAll(".support-tab")

        tabs.forEach(tab =>
        {
            tab.addEventListener("click", () =>
            {
                const tabName = tab.dataset.tab

                this.activateTab(tabName)

                AppState.setTab(tabName)

                if(onTabChange)
                {
                    onTabChange()
                }
            })
        })
    },


    activateTab(tabName)
    {
        const tabs = document.querySelectorAll(".support-tab")

        tabs.forEach(tab =>
        {
            tab.classList.remove("active")

            if(tab.dataset.tab === tabName)
            {
                tab.classList.add("active")
            }
        })
    }

}

export default Tabs