import React from "react";

const Poll = ({ poll, onVote }) => {
    const totalVotes = poll.options.reduce((acc, opt) => acc + opt.votes, 0);
    const alreadyVoted = poll.options.some(opt => (opt.voters || []).includes(poll.currentUser));

    return (
        <div className="p-4 border rounded-xl shadow-md bg-white my-4">
            <h2 className="text-lg font-semibold mb-2">{poll.question}</h2>
            <ul className="space-y-3">
                {poll.options.map((option, index) => {
                    const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
                    const voters = option.voters || [];

                    return (
                        <li key={index} className="relative">
                            <div className="flex justify-between items-center mb-1">
                                <span>{option.text}</span>
                                <span>{option.votes} votes</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                    className="bg-blue-500 h-3 rounded-full transition-all duration-500 ease-in-out"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                            <p className="text-xs text-gray-600 mt-1">
                                {percentage.toFixed(1)}% — {voters.length > 0 ? `Voters: ${voters.join(", ")}` : "No voters yet"}
                            </p>
                            {!alreadyVoted && (
                                <button
                                    className="mt-2 text-sm text-blue-600 hover:underline"
                                    onClick={() => onVote(index)}
                                >
                                    Vote
                                </button>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default Poll;
