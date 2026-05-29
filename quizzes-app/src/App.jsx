import { useEffect, useEffectEvent, useState } from "react";
import "./App.css";

const featuredTopics = [
  "React",
  "JavaScript",
  "Java",
  "Python",
  "SQL",
  "AI",
];

const topicAliases = {
  ai: "ai",
  "amazon web services": "aws",
  "artificial intelligence": "ai",
  css: "css",
  cloud: "cloud",
  html: "html",
  java: "java",
  javascript: "javascript",
  js: "javascript",
  python: "python",
  react: "react",
  sql: "sql",
};

const normalizeTopic = (value) => value.trim().toLowerCase().replace(/\s+/g, " ");

const resolveTopicKey = (value) => topicAliases[normalizeTopic(value)] ?? normalizeTopic(value);

const calculateScore = (questions, answers) =>
  questions.reduce((total, question, index) => {
    if (answers[index] === question.answer) {
      return total + 1;
    }

    return total;
  }, 0);

const App = () => {
  const [topic, setTopic] = useState("");
  const [activeTopic, setActiveTopic] = useState("");
  const [error, setError] = useState("");
  const [quizStarted, setQuizStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [reviewAnswers, setReviewAnswers] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(300);

  const topicCount = featuredTopics.length;
  const finishQuizFromTimer = useEffectEvent(() => {
    setScore(calculateScore(questions, selectedAnswers));
    setShowResult(true);
  });

  const fetchQuestions = async (technology) => {

    try {

      const response = await fetch(
        `http://localhost:5000/questions/${technology.toLowerCase()}`
      )

      const data = await response.json()

      if (!data.length) {
        setError(`No quiz available for "${technology}"`)
        return []
      }

      // Convert database format to frontend format
      const shuffled = data.sort(() => Math.random() - 0.5)

      // Convert DB format to frontend format
      return shuffled.map((item) => ({
        question: item.question,
        options: [
          item.option1,
          item.option2,
          item.option3,
          item.option4,
        ],
        answer: item.answer,
      }))

    } catch (error) {

      console.log(error)
      setError("Failed to fetch questions")

      return []
    }
  }

  const startQuiz = async () => {
    const trimmedTopic = topic.trim();

    if (!trimmedTopic) {
      setError("Please enter a technology name before starting the quiz.");
      return;
    }

    const generatedQuestions = await fetchQuestions(trimmedTopic);

    if (!generatedQuestions.length) {
      setError(`No quiz is available for "${trimmedTopic}" yet. Try React, Java, Python, SQL, or AI.`);
      return;
    }

    setError("");
    setActiveTopic(trimmedTopic);
    setQuestions(generatedQuestions);
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setScore(0);
    setReviewAnswers(false);
    setShowResult(false);
    setTimeLeft(300);
    setQuizStarted(true);
  };

  const handleAnswer = (option) => {
    setSelectedAnswers((previous) => ({
      ...previous,
      [currentQuestion]: option,
    }));
  };

  const nextQuestion = () => {
    setCurrentQuestion((previous) =>
      previous < questions.length - 1 ? previous + 1 : previous,
    );
  };

  const prevQuestion = () => {
    setCurrentQuestion((previous) => (previous > 0 ? previous - 1 : previous));
  };

  const submitQuiz = () => {
    setScore(calculateScore(questions, selectedAnswers));
    setShowResult(true);
  };

  const resetQuiz = () => {
    setQuizStarted(false);
    setShowResult(false);
    setReviewAnswers(false);
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setScore(0);
    setTimeLeft(300);
  };

  const handleTopicChange = (event) => {
    setTopic(event.target.value);

    if (error) {
      setError("");
    }
  };

  const handleTopicPick = (value) => {
    setTopic(value);
    setError("");
  };

  const handleTopicKeyDown = (event) => {
    if (event.key === "Enter") {
      startQuiz();
    }
  };

  useEffect(() => {
    if (!quizStarted || showResult || timeLeft === 0) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0);
        finishQuizFromTimer();
        return;
      }

      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [quizStarted, showResult, timeLeft]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="app">
      {!quizStarted ? (
        <section className="home-card">
          <p className="eyebrow">Interactive Learning Hub</p>
          <h1>Test Your Skills in Any Technology</h1>
          <p className="home-copy">
            Type your favorite course or tech topic, then start a quick challenge with clean visuals,
            instant feedback, and a responsive layout.
          </p>

          <div className="home-stats">
            <div className="stat-card">
              <span className="stat-value">{topicCount}+</span>
              <span className="stat-label">quiz topics ready</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">5</span>
              <span className="stat-label">questions per round</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">05:00</span>
              <span className="stat-label">countdown timer</span>
            </div>
          </div>

          <div className="search-panel">
            <input
              className="topic-input"
              type="text"
              placeholder="Enter Technology Name"
              value={topic}
              onChange={handleTopicChange}
              onKeyDown={handleTopicKeyDown}
            />

            <button className="primary-button" type="button" onClick={startQuiz}>
              Start Quiz
            </button>

            {error ? (
              <p className="error-message" role="alert">
                {error}
              </p>
            ) : (
              <p className="helper-text">Try React, JavaScript, Java, Python, SQL, AI, AWS, HTML, or CSS.</p>
            )}
          </div>

          <div className="topic-chips" aria-label="Popular quiz topics">
            {featuredTopics.map((item) => (
              <button
                key={item}
                className="chip-button"
                type="button"
                onClick={() => handleTopicPick(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </section>
      ) : showResult ? (
        <section className="result-card">
          <div className="result-header">
            <p className="eyebrow">Quiz Complete</p>
            <h1>{activeTopic} Quiz Result</h1>
            <p className="home-copy">You finished the round. Review your score and revisit each answer below.</p>
          </div>

          <div className="score-grid">
            <div className="score-box">
              <span className="score-label">Score</span>
              <strong>
                {score} / {questions.length}
              </strong>
            </div>
            <div className="score-box">
              <span className="score-label">Accuracy</span>
              <strong>{((score / questions.length) * 100).toFixed(0)}%</strong>
            </div>
          </div>

          <div className="buttons">
            <button className="secondary-button" type="button" onClick={() => setReviewAnswers((previous) => !previous)}>
              {reviewAnswers ? "Hide Review" : "Review Answers"}
            </button>
            <button className="primary-button" type="button" onClick={resetQuiz}>
              Start Another Quiz
            </button>
          </div>

          {reviewAnswers && (
            <div className="review-section">
              {questions.map((question, index) => (
                <article key={question.question} className="review-card">
                  <h3>
                    {index + 1}. {question.question}
                  </h3>
                  <p>
                    Your answer:
                    <span
                      className={
                        selectedAnswers[index] === question.answer ? "answer-correct" : "answer-wrong"
                      }
                    >
                      {" "}
                      {selectedAnswers[index] ?? "Not answered"}
                    </span>
                  </p>
                  <p>
                    Correct answer:
                    <span className="answer-correct"> {question.answer}</span>
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="quiz-card">
          <div className="quiz-top">
            <div>
              <p className="eyebrow">{activeTopic} Challenge</p>
              <h2>
                Question {currentQuestion + 1} of {questions.length}
              </h2>
            </div>

            <div className="timer-badge">
              {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
            </div>
          </div>

          <div className="question-card">
            <h3>{questions[currentQuestion].question}</h3>

            <div className="options">
              {questions[currentQuestion].options.map((option) => (
                <button
                  key={option}
                  className={`option-button ${selectedAnswers[currentQuestion] === option ? "option-selected" : ""
                    }`}
                  type="button"
                  onClick={() => handleAnswer(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="buttons">
            <button
              className="secondary-button"
              type="button"
              onClick={prevQuestion}
              disabled={currentQuestion === 0}
            >
              Previous
            </button>

            {currentQuestion < questions.length - 1 ? (
              <button className="primary-button" type="button" onClick={nextQuestion}>
                Next
              </button>
            ) : (
              <button className="primary-button" type="button" onClick={submitQuiz}>
                Submit Quiz
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default App;
