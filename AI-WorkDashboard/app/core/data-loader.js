/*
---------------------------------------------------------
AI WorkDashboard
Data Loader
---------------------------------------------------------
Location:
MYPYTHONLEARN/AI-Workbench/AI-WorkDashboard/app/core/data-loader.js
---------------------------------------------------------
*/

const DataLoader = {

    /*
    -----------------------------------------------------
    COMMON JSON LOADER
    -----------------------------------------------------
    */

    async loadJson(path, label = "JSON file")
    {
        try
        {
            const response = await fetch(path)

            if(!response.ok)
            {
                throw new Error(
                    `${label} could not be loaded. Status: ${response.status}. Path: ${path}`
                )
            }

            return await response.json()
        }
        catch(error)
        {
            console.error(`DataLoader error while loading ${label}:`, error)
            throw error
        }
    },


    /*
    -----------------------------------------------------
    LOAD PIPELINE CONFIG
    -----------------------------------------------------
    */

    async loadPipelineConfig()
    {
        const path = "./shared/pipeline-config.json"
        return await this.loadJson(path, "Pipeline Config")
    },


    /*
    -----------------------------------------------------
    LOAD DOMAIN CONFIG
    -----------------------------------------------------
    */

    async loadDomainConfig(domain)
    {
        const path = `../data/domains/${domain}/domain.json`
        return await this.loadJson(path, `Domain Config (${domain})`)
    },


    /*
    -----------------------------------------------------
    LOAD STAGE DATA
    -----------------------------------------------------
    */

    async loadStageData(domain, stageFile)
    {
        const path = `../data/domains/${domain}/stages/${stageFile}`
        return await this.loadJson(path, `Stage Data (${domain}/${stageFile})`)
    }

}

export default DataLoader