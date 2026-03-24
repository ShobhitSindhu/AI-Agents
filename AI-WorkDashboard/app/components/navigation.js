/*
---------------------------------------------------------
AI WorkDashboard
Navigation Component
---------------------------------------------------------
Location:
app/components/navigation.js
---------------------------------------------------------
*/

import AppState from "../core/app-state.js"

const Navigation = {

    initialize(onNavigate)
    {
        const nextBtn = document.getElementById("btnNextStage")
        const prevBtn = document.getElementById("btnPrevStage")

        if(nextBtn)
        {
            nextBtn.addEventListener("click", () =>
            {
                AppState.goToNextStage()

                if(onNavigate)
                {
                    onNavigate()
                }
            })
        }

        if(prevBtn)
        {
            prevBtn.addEventListener("click", () =>
            {
                AppState.goToPreviousStage()

                if(onNavigate)
                {
                    onNavigate()
                }
            })
        }
    }

}

export default Navigation