const QtyControl = ({ qty, onInc, onDec, maxed = false }) => (
  <div className="flex w-full items-center justify-between rounded-md bg-[#2B1810] py-2.5 text-white">
    <button type="button" className="px-4 text-lg font-bold hover:text-gray-300" onClick={onDec}>−</button>
    <span className="font-semibold">{qty}</span>
    <button
      type="button"
      disabled={maxed}
      className="px-4 text-lg font-bold hover:text-gray-300 disabled:cursor-not-allowed disabled:opacity-30"
      onClick={onInc}
    >
      +
    </button>
  </div>
)

export default QtyControl