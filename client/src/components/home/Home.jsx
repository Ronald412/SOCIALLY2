import React from "react";
import RecomUsers from "./RecomUsers";
import PostLists from "../post/PostLists";
import StudyHeatmap from "../heatmap/StudyHeatmap";

function Home() {
  return (
    <div className="flex flex-col md:flex-row justify-center md:justify-between max-w-[1200px] mx-auto px-2 sm:px-4 md:pl-24 mt-6 md:mt-8 gap-6 md:gap-10">
      {/* MAIN FEED (Now only shows the list of posts) */}
      <div className="w-full md:w-[65%] lg:w-[60%] flex flex-col gap-6">
        <PostLists />
      </div>

      {/* SIDEBAR (Contains Recommended Users and Heatmap) */}
      <div className="hidden md:flex flex-col gap-6 w-[280px] lg:w-[300px] shrink-0 mr-20">
        <RecomUsers />
        <StudyHeatmap />
      </div>
    </div>
  );
}

export default Home;