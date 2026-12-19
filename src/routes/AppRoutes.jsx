import { Routes, Route } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import RouteError from "../components/ErrorBoundary/RouteError";

import Home from "../pages/Home/Home";
import Tests from "../pages/Tests/Tests";
import Leaderboard from "../pages/Leaderboard/Leaderboard";
import Settings from "../pages/Settings/Settings";
import NotFound from "../pages/NotFound/NotFound";

import ReactionTime from "../tests/ReactionTime/ReactionTime";
import TypingTest from "../tests/TypingTest/TypingTest";
import AimTrainer from "../tests/AimTrainer/AimTrainer";
import NumberMemory from "../tests/NumberMemory/NumberMemory";

import VerbalMemory from "../tests/VerbalMemory/VerbalMemory";
import SequenceMemory from "../tests/SequenceMemory/SequenceMemory";
import VisualMemory from "../tests/VisualMemory/VisualMemory";
import ChimpTest from "../tests/ChimpTest/ChimpTest";
import MemoryTiles from "../tests/MemoryTiles/MemoryTiles";
import MathSpeed from "../tests/MathSpeed/MathSpeed";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />} errorElement={<RouteError />}>
        <Route index element={<Home />} />

        <Route path="tests" element={<Tests />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="settings" element={<Settings />} />

        {/* Current Live Games */}
        <Route
          path="tests/reaction-time"
          element={<ReactionTime />}
        />

        <Route
          path="tests/typing-test"
          element={<TypingTest />}
        />

        <Route
          path="tests/aim-trainer"
          element={<AimTrainer />}
        />

        <Route
          path="tests/number-memory"
          element={<NumberMemory />}
        />

        {/* Memory & Speed Games */}
        <Route
          path="tests/verbal-memory"
          element={<VerbalMemory />}
        />

        <Route
          path="tests/sequence-memory"
          element={<SequenceMemory />}
        />

        <Route
          path="tests/visual-memory"
          element={<VisualMemory />}
        />

        <Route
          path="tests/chimp-test"
          element={<ChimpTest />}
        />

        <Route
          path="tests/memory-tiles"
          element={<MemoryTiles />}
        />

        <Route
          path="tests/math-speed"
          element={<MathSpeed />}
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;