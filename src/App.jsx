import { useState } from "react";
import "./App.css";

import AuthChoice from "./pages/AuthChoice";
import { memberApi } from "./config/api";
import { createGuestApi, sampleQuiz } from "./guest";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import StartSession from "./pages/StartSession";
import Quiz from "./pages/Quiz";
import Rewards from "./pages/Rewards";
import Progress from "./pages/Progress";

function readStoredStudentProfile() {
  try {
    return JSON.parse(localStorage.getItem("studentProfile") || "null");
  } catch {
    return null;
  }
}

function App() {
  const [session, setSession] = useState({ key: 0, page: "auth" });
  const exit = (page = "auth") => setSession(current => ({ key: current.key + 1, page }));
  return <AppSession key={session.key} initialPage={session.page} exit={exit} />;
}

function AppSession({ initialPage, exit }) {
  const [api, setApi] = useState(null);
  const [page, setPage] = useState(initialPage);
  const [quiz, setQuiz] = useState(null);
  const [gradeResult, setGradeResult] = useState(null);
  const [rewardResult, setRewardResult] = useState(null);
  const [compulsoryQuiz, setCompulsoryQuiz] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [sessionInfo, setSessionInfo] = useState({
    sessionTimeMinutes: 10,
    streakMultiplier: 1,
    userId: localStorage.getItem("userId") || "guest-user",
    studentProfile: readStoredStudentProfile(),
  });

  const handleSetCurrentUser = (user, token) => {
    setApi(memberApi(token));
    setCurrentUser(user);
    setSessionInfo((current) => ({
      ...current,
      userId: user.id,
      studentProfile: user.survey || readStoredStudentProfile(),
    }));
  };

  const enterGuest = () => {
    setApi(createGuestApi());
    setCurrentUser({ id: "guest", name: "Guest", email: "" });
    setSessionInfo({ userId: "guest", sessionTimeMinutes: 10, streakMultiplier: 1 });
    setQuiz(sampleQuiz);
    setPage("home");
  };

  const handleLogout = (nextPage = "auth") => {
    if (!api?.guest) {
      localStorage.removeItem("userId");
      localStorage.removeItem("userName");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("studentProfile");
    }
    exit(nextPage === "signup" ? "signup" : "auth");
  };

  return (
    <>
      {page === "auth" && <AuthChoice setPage={setPage} onGuest={enterGuest} />}
      {page === "login" && (
        <Login setPage={setPage} mode="login" setCurrentUser={handleSetCurrentUser} />
      )}
      {page === "signup" && (
        <Login setPage={setPage} mode="signup" setCurrentUser={handleSetCurrentUser} />
      )}
      {page === "home" && <Home guest={api.guest} setPage={setPage} onLogout={handleLogout} />}
      {page === "profile" && <Profile guest={api.guest} setPage={setPage} onLogout={handleLogout} />}

      {page === "start" && (
        <StartSession
          api={api}
          setPage={setPage}
          setQuiz={setQuiz}
          setGradeResult={setGradeResult}
          setRewardResult={setRewardResult}
          setCompulsoryQuiz={setCompulsoryQuiz}
          sessionInfo={sessionInfo}
          setSessionInfo={setSessionInfo}
          onLogout={handleLogout}
        />
      )}
      {page === "quiz" && (
        <Quiz
          api={api}
          setPage={setPage}
          quiz={quiz}
          setQuiz={setQuiz}
          setGradeResult={setGradeResult}
          setRewardResult={setRewardResult}
          compulsoryQuiz={compulsoryQuiz}
          setCompulsoryQuiz={setCompulsoryQuiz}
          sessionInfo={sessionInfo}
          onLogout={handleLogout}
        />
      )}
      {page === "rewards" && (
        <Rewards
          api={api}
          setPage={setPage}
          gradeResult={gradeResult}
          rewardResult={rewardResult}
          sessionInfo={sessionInfo}
          onLogout={handleLogout}
        />
      )}
      {page === "progress" && (
        <Progress api={api} setPage={setPage} currentUser={currentUser} onLogout={handleLogout} />
      )}
    </>
  );
}

export default App;
