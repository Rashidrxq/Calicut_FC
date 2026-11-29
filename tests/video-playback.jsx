import React from "react";
import {createRoot} from "react-dom/client";
import {InstantVideos} from "../src/features/home/InstantVideos";
const items=[{id:"M7lc1UVf-VE",title:"YouTube API sample",category:"QA",date:"Test only",detail:"Isolated playback test",source:"YouTube API sample"}];
createRoot(document.getElementById("root")).render(<InstantVideos items={items}/>);
