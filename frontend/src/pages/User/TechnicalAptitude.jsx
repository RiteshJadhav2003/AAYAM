import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Terminal, Calculator, ArrowRight } from "lucide-react";

export default function TechnicalAptitude() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-8 max-w-5xl mx-auto">

            {/* Header */}
            <div className="border-b border-white/5 pb-6 mb-8">
                <Link
                    to="/dashboard"
                    className="flex items-center gap-2 text-xs text-violet-400 hover:underline mb-3"
                >
                    <ArrowLeft size={12} />
                    Back to Dashboard
                </Link>

                <h2 className="text-3xl font-bold flex items-center gap-3">
                    <Terminal className="text-cyan-400" size={28} />
                    Technical Aptitude
                </h2>

                <p className="text-white/40 text-sm mt-2">
                    Choose the assessment you want to attempt.
                </p>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Technical Quiz */}
                <div className="border border-white/5 rounded-2xl bg-white/[0.02] p-6 hover:border-cyan-500/40 transition-all">

                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                        <Terminal size={28} />
                    </div>

                    <h3 className="text-xl font-semibold mt-5">
                        Technical Quiz
                    </h3>

                    <p className="text-white/40 text-sm mt-2">
                        Test your programming, database, operating system,
                        networking and software engineering concepts.
                    </p>

                    <button
                        onClick={() => navigate("/technical/quizzes")}
                        className="mt-6 w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 rounded-xl py-3 text-sm font-semibold transition-all"
                    >
                        Start Technical Quiz
                        <ArrowRight size={16} />
                    </button>

                </div>

                {/* Aptitude Quiz */}
                <div className="border border-white/5 rounded-2xl bg-white/[0.02] p-6 hover:border-violet-500/40 transition-all">

                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                        <Calculator size={28} />
                    </div>

                    <h3 className="text-xl font-semibold mt-5">
                        Aptitude Quiz
                    </h3>

                    <p className="text-white/40 text-sm mt-2">
                        Evaluate your quantitative aptitude, logical reasoning,
                        analytical ability and problem-solving skills.
                    </p>

                    <button
                        onClick={() => navigate("/aptitude/quizzes")}
                        className="mt-6 w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 rounded-xl py-3 text-sm font-semibold transition-all"
                    >
                        Start Aptitude Quiz
                        <ArrowRight size={16} />
                    </button>

                </div>

            </div>

        </div>
    );
}