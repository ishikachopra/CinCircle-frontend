// eslint-disable-next-line react/prop-types
export const UpgradeModal = ({ onUpgrade, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-white text-black p-6 rounded-xl shadow-xl w-96">
        <h2 className="text-xl font-bold mb-3">Room Expired</h2>
        <p className="text-gray-700 mb-6">
          Your watch session has ended. Upgrade your plan to continue watching
          without interruption.
        </p>

        <div className="flex justify-between">
          <button
            className="bg-purple-600 text-white px-4 py-2 rounded"
            onClick={onUpgrade}
          >
            Upgrade Plan
          </button>

          <button className="bg-gray-300 px-4 py-2 rounded" onClick={onClose}>
            Exit
          </button>
        </div>
      </div>
    </div>
  );
};

// export default UpgradeModal;
