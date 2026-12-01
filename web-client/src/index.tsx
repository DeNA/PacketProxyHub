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

import React from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';
import {Provider} from 'react-redux';
import {BrowserRouter as Router, Route, Routes} from "react-router-dom"
import {Auth, SignIn} from "./Component";
import {createTheme, ThemeProvider} from "@mui/material";
import {blue} from "@mui/material/colors";
import {store} from "./Redux/store";

const customTheme = createTheme({
    mixins: {
        toolbar: {
            minHeight: 42
        }
    },
    palette: {
        primary: {
            main: blue[300]
        },
        // keep Material-UI v4's default secondary color (MUI v5+ changed it to purple)
        secondary: {
            light: "#ff4081",
            main: "#f50057",
            dark: "#c51162",
            contrastText: "#fff"
        }
    },
    components: {
        MuiCheckbox: {
            defaultProps: {
                color: "primary"
            }
        },
        // Material-UI v4 underlined links only on hover (MUI v5+ default is "always")
        MuiLink: {
            defaultProps: {
                underline: "hover"
            }
        },
        MuiList: {
            defaultProps: {
                dense: false
            }
        },
        MuiRadio: {
            defaultProps: {
                color: "primary"
            }
        },
        MuiSwitch: {
            defaultProps: {
                color: "primary"
            }
        },
        MuiTable: {
            defaultProps: {
                size: "small"
            }
        },
        MuiTextField: {
            defaultProps: {
                variant: "outlined"
                //InputProps: {
                //    style: {
                //        height: 38
                //    }
                //}
            }
        },
    },
    typography: {
        fontSize: 14,
        button: {
            textTransform: "none"
        }
    }
})

createRoot(document.getElementById("root")!).render(
    <Provider store={store}>
        <ThemeProvider theme={customTheme}>
            <Router>
                <Routes>
                    <Route path="/signin" element={<SignIn redirectPath="/" />} />
                    <Route path="/*" element={<Auth />} />
                </Routes>
            </Router>
        </ThemeProvider>
    </Provider>
)
