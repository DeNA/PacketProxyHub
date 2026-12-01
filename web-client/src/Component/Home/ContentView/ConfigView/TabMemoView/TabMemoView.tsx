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

import React, {useState, useCallback, useMemo} from "react";
import {Button, Snackbar} from "@mui/material";
import {Config, configUpdate} from "../../../../../Redux";
import {useDispatch} from "react-redux";
import SimpleMDEEditor from "react-simplemde-editor";
import 'easymde/dist/easymde.min.css';
import {Alert} from "@mui/material";
import ApiClient from "../../../../../Common/ApiClient";
import EasyMDE from "easymde"

interface Props {
    config: Config
}

const TabMemoView : React.FC<Props> = ({config}) => {

    const template = `# ${config.name}\n\n - test`

    const dispatch = useDispatch()

    // react-simplemde-editor v5 recreates the editor when these references change, so keep them stable
    const mdeOptions = useMemo<EasyMDE.Options>(() => ({minHeight:"500px",maxHeight:"auto",spellChecker:false}), [])
    const getMdeInstance = useCallback((instance: EasyMDE) => {
        if (!instance.isPreviewActive()) {
            EasyMDE.togglePreview(instance)
        }
    }, [])
    const [openState, setOpenState] = useState(false)

    const handleOnChange = (value: string) => {
        dispatch(configUpdate({id: config.id, changes: {...config, memo:value}}))
    }

    const handleOnSave = () => {
        (async () => {
            const apiClient = new ApiClient()
            await apiClient.editConfigAndRedux(dispatch, config)
            setOpenState(true)
        })()
    }

    return (
        <div style={{width:"90%",margin:"0 auto",marginTop:"2em"}}>
            <div>
                <Button variant="contained" size="small" color="primary" onClick={handleOnSave}>
                    保存
                </Button>
            </div>
            <div style={{margin:"1em 0"}}>
                <SimpleMDEEditor
                    getMdeInstance={getMdeInstance}
                    onChange={handleOnChange}
                    value={config.memo.length > 0 ? config.memo : template}
                    options={mdeOptions}
                />
            </div>
            <Snackbar anchorOrigin={{vertical:"top",horizontal:"center"}} open={openState} autoHideDuration={2000} onClose={() => {setOpenState(false)}}>
                <Alert onClose={() => {setOpenState(false)}} severity="success">
                    保存しました
                </Alert>
            </Snackbar>
        </div>
    )
}

export default TabMemoView