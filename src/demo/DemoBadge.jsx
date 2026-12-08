import { IS_DEMO } from "../config/api";

// Small notice so visitors know they are looking at sample data.
function DemoBadge() {
  if (!IS_DEMO) return null;
  return (
    <div
      dir="ltr"
      className="fixed bottom-3 left-3 z-50 rounded-lg bg-black/75 px-3 py-2 text-xs text-white shadow-lg"
    >
      Demo mode · sample data · sign-in code: 123456
    </div>
  );
}

export default DemoBadge;
