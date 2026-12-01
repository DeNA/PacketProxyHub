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

import React, {useCallback, useRef} from 'react'
import {Pane, SplitPane} from "react-split-pane";
import {ListOrgsView} from "./TreeView";
import {useNavigate} from "react-router-dom";
import {Config, Org, Project, selectTreePaneWidth, treePaneSetWidth} from "../../../Redux";
import {useDispatch, useSelector} from "react-redux";
import ApiClient from "../../../Common/ApiClient";

interface Props {
    selectedId: string
    children?: React.ReactNode
}

// SplitView is re-mounted whenever the page type changes (org / project / config),
// so keep the tree pane's scroll position outside the component.
let savedTreeScrollTop = 0

const SplitView : React.FC<Props> = ({selectedId, children}) => {

    const navigate = useNavigate()
    const dispatch = useDispatch()
    const width = useSelector(selectTreePaneWidth)
    const apiClient = new ApiClient()
    const restoringRef = useRef(true)
    const cleanupRef = useRef<() => void>(undefined)

    // SplitPane renders the pane contents after mounting, and the tree may not have
    // its final layout yet, so keep restoring the saved position while its size
    // changes, for a short while or until the user scrolls by themselves.
    const treeRef = useCallback((el: HTMLDivElement | null) => {
        cleanupRef.current?.()
        cleanupRef.current = undefined
        if (!el) {
            return
        }
        restoringRef.current = true
        const restore = () => {
            if (restoringRef.current) {
                el.scrollTop = savedTreeScrollTop
            }
        }
        const stopRestoring = () => { restoringRef.current = false }
        restore()
        const observer = new ResizeObserver(restore)
        observer.observe(el)
        if (el.firstElementChild) {
            observer.observe(el.firstElementChild)
        }
        const timer = setTimeout(stopRestoring, 1000)
        const events = ["wheel", "touchstart", "mousedown", "keydown"]
        events.forEach((type) => el.addEventListener(type, stopRestoring, {passive: true}))
        cleanupRef.current = () => {
            observer.disconnect()
            clearTimeout(timer)
            events.forEach((type) => el.removeEventListener(type, stopRestoring))
        }
    }, [])

    return (
        <div style={{height:"calc(100vh - 48px)"}}>
            <SplitPane direction="horizontal" dividerClassName="tree-pane-divider" onResize={(sizes: number[]) => {dispatch(treePaneSetWidth(`${sizes[0]}px`))}} >
                <Pane minSize="200px" size={width} maxSize="400px" >
                    <div
                        ref={treeRef}
                        style={{height:"calc(100vh - 48px)",overflowY:"auto"}}
                        onScroll={(e) => {
                            if (!restoringRef.current) {
                                savedTreeScrollTop = e.currentTarget.scrollTop
                            }
                        }}
                    >
                        <ListOrgsView
                            selectedId={selectedId}
                            onClickOrg={async (org: Org) => {
                                await apiClient.fetchOrgsAndRedux(dispatch)
                                navigate(`/${encodeURIComponent(org.name)}`)
                            }}
                            onClickProject={async (org:Org, project: Project) => {
                                const ret = await apiClient.fetchProjectsAndRedux(dispatch, org.id)
                                if (ret === undefined) {
                                    navigate(`/`)
                                } else {
                                    navigate(`/${encodeURIComponent(org.name)}/${encodeURIComponent(project.name)}`)
                                }
                            }}
                            onClickConfig={async (org:Org, project:Project, config: Config) => {
                                const ret = await apiClient.fetchConfigsAndRedux(dispatch, project)
                                if (ret === undefined) {
                                    navigate(`/${encodeURIComponent(org.name)}`)
                                } else {
                                    navigate(`/${encodeURIComponent(org.name)}/${encodeURIComponent(project.name)}/${encodeURIComponent(config.name)}`)
                                }
                            }}
                        />
                    </div>
                </Pane>
                <Pane>
                <div style={{height:"calc(100vh - 48px)",overflow:"auto"}}>
                    { children }
                </div>
                </Pane>
            </SplitPane>
        </div>
    )
}

export default SplitView