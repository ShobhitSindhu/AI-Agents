/*
---------------------------------------------------------
AI WorkDashboard
Top Pipeline Component
---------------------------------------------------------
Location:
app/components/top-pipeline.js
---------------------------------------------------------
---------------------------------------------------------
Displays AI pipeline stages at the top of the dashboard
---------------------------------------------------------
*/

import AppState from "../core/app-state.js"
import { isStageComplete } from "../core/progress-tracker.js"

const TopPipeline = {

    render()
    {
        const container = document.getElementById("stagePipeline")

        container.innerHTML = ""

        const stages = AppState.pipelineConfig.stages
            .sort((a, b) => a.order - b.order)

        stages.forEach(stage =>
        {
            const chip = document.createElement("button")

            chip.className = "stage-chip"
            chip.dataset.stage = stage.id
            chip.textContent = stage.label

            /*
            ACTIVE STAGE
            */

            if (stage.id === AppState.currentStageId)
            {
                chip.classList.add("active")
            }

            /*
            ACTIVE STAGE
            */
            
            if (isStageComplete(stage.id))
            {
                chip.classList.add("completed")
            }

            container.appendChild(chip)
        })
    }

}

export default TopPipeline