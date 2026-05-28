export default function LoadingSpinner() {
  return (
    <div id="loading-spinner-container" class="flex flex-col items-center justify-center p-12 w-full h-full min-h-[300px]">
      <div 
        id="spinner-ring"
        class="w-10 h-10 border-4 border-[#800000]/20 border-t-[#800000] rounded-full animate-spin"
      ></div>
      <p id="spinner-text" class="text-xs text-gray-500 font-medium mt-3 tracking-wider">LOADING VASTUVEDA SYSTEM...</p>
    </div>
  );
}
