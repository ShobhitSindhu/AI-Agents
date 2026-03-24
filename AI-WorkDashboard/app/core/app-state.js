/*
---------------------------------------------------------
AI WorkDashboard
Application State Manager
---------------------------------------------------------
Location:
MYPYTHONLEARN/AI-Workbench/AI-WorkDashboard/app/core/app-state.js
---------------------------------------------------------
*/


const AppState = {

    /*
    -----------------------------------------------------
    CURRENT DOMAIN
    -----------------------------------------------------
    */

    domain: "MerchAutoMobile",


    /*
    -----------------------------------------------------
    CURRENT STAGE
    -----------------------------------------------------
    */

    currentStageId: "human-language",


    /*
    -----------------------------------------------------
    CURRENT SUPPORT TAB
    -----------------------------------------------------
    */

    currentTab: "example",


    /*
    -----------------------------------------------------
    PIPELINE CONFIGURATION
    -----------------------------------------------------
    */

    pipelineConfig: null,


    /*
    -----------------------------------------------------
    STAGE ORDER LIST
    -----------------------------------------------------
    */

    stageOrder: [],


    /*
    -----------------------------------------------------
    INITIALIZE STATE
    -----------------------------------------------------
    */

    initialize(pipelineConfig)
    {
        this.pipelineConfig = pipelineConfig

        this.stageOrder = pipelineConfig.stages
            .sort((a,b) => a.order - b.order)
            .map(stage => stage.id)

        this.currentStageId = pipelineConfig.defaultStageId
    },


    /*
    -----------------------------------------------------
    GET CURRENT STAGE INDEX
    -----------------------------------------------------
    */

    getCurrentStageIndex()
    {
        return this.stageOrder.indexOf(this.currentStageId)
    },


    /*
    -----------------------------------------------------
    MOVE TO NEXT STAGE
    -----------------------------------------------------
    */

    goToNextStage()
    {
        const index = this.getCurrentStageIndex()

        if(index < this.stageOrder.length - 1)
        {
            this.currentStageId = this.stageOrder[index + 1]
        }
    },


    /*
    -----------------------------------------------------
    MOVE TO PREVIOUS STAGE
    -----------------------------------------------------
    */

    goToPreviousStage()
    {
        const index = this.getCurrentStageIndex()

        if(index > 0)
        {
            this.currentStageId = this.stageOrder[index - 1]
        }
    },


    /*
    -----------------------------------------------------
    SET STAGE
    -----------------------------------------------------
    */

    setStage(stageId)
    {
        this.currentStageId = stageId
    },


    /*
    -----------------------------------------------------
    SET TAB
    -----------------------------------------------------
    */

    setTab(tabName)
    {
        this.currentTab = tabName
    }


}



export default AppState