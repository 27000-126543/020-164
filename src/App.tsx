import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import NavBar from "@/components/NavBar";
import Home from "@/pages/Home";
import LevelGame from "@/pages/LevelGame";
import Review from "@/pages/Review";
import Leaderboard from "@/pages/Leaderboard";

export default function App() {
  return (
    <Router>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/level/:id" element={<LevelGame />} />
        <Route path="/review/:id" element={<Review />} />
        <Route path="/leaderboard/:id" element={<Leaderboard />} />
      </Routes>
    </Router>
  );
}
