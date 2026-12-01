/*
 * Copyright 2021 DeNA Co., Ltd.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React, {useEffect} from "react"
import {Route, Routes, useParams} from "react-router-dom";
import {useDispatch} from "react-redux";
import SplitView from "./SplitView/SplitView";
import HomeOrg from "./HomeOrg";
import HomeProject from "./HomeProject";
import HomeConfig from "./HomeConfig";
import HomeRedirector from "./HomeRedirector";
import {RootView} from "./ContentView";
import ApiClient from "../../Common/ApiClient";

// react-router v6+ returns already-decoded params from useParams()
const RedirectorRoute : React.FC = () => {
    const {orgId = "", projectId, configId, configTabName} = useParams()
    return (
        <HomeRedirector
            orgId={orgId}
            projectId={projectId}
            configId={configId}
            configTabName={configTabName}
        />
    )
}

const OrgRoute : React.FC = () => {
    const {orgName = ""} = useParams()
    return <HomeOrg orgName={orgName}/>
}

const ProjectRoute : React.FC = () => {
    const {orgName = "", projectName = ""} = useParams()
    return <HomeProject orgName={orgName} projectName={projectName}/>
}

const ConfigRoute : React.FC = () => {
    const {orgName = "", projectName = "", configName = "", configTabName} = useParams()
    return (
        <HomeConfig
            orgName={orgName}
            projectName={projectName}
            configName={configName}
            configTabName={configTabName}
        />
    )
}

const Home : React.FC = () => {

    const dispatch = useDispatch()
    const apiClient = new ApiClient()

    useEffect(() => {
        (async () => {
            await apiClient.fetchAllAndRedux(dispatch)
        })()
    }, [])

    return (
        <div>
            <Routes>
                <Route path="orgs/:orgId/projects/:projectId/configs/:configId/:configTabName" element={<RedirectorRoute/>}/>
                <Route path="orgs/:orgId/projects/:projectId/configs/:configId" element={<RedirectorRoute/>}/>
                <Route path="orgs/:orgId/projects/:projectId" element={<RedirectorRoute/>}/>
                <Route path="orgs/:orgId" element={<RedirectorRoute/>}/>
                <Route path=":orgName" element={<OrgRoute/>}/>
                <Route path=":orgName/:projectName" element={<ProjectRoute/>}/>
                <Route path=":orgName/:projectName/:configName" element={<ConfigRoute/>}/>
                <Route path=":orgName/:projectName/:configName/:configTabName" element={<ConfigRoute/>}/>
                <Route path="*" element={
                    <SplitView selectedId="" >
                        <RootView />
                    </SplitView>
                }/>
            </Routes>
        </div>
    )
}

export default Home
