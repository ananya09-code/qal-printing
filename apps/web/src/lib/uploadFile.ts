// Ends an upload that has stopped moving, such as after the internet went away.
const longestStopMs = 30_000;

// Sends one file straight to storage. Answers false if it did not arrive.
// Fetch can't say how far an upload is, so this uses the older way.
export function uploadFile(
  uploadUrl: string,
  file: Blob,
  // From 0 to 1
  onProgress?: (part: number) => void,
) {
  return new Promise<boolean>((resolve) => {
    const request = new XMLHttpRequest();
    let stopTimer: ReturnType<typeof setTimeout> | undefined;
    const waitAgain = () => {
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => request.abort(), longestStopMs);
    };

    request.upload.onprogress = ({ loaded, total }) => {
      waitAgain();
      if (total > 0) onProgress?.(loaded / total);
    };
    // Runs at the end, also after an error
    request.onloadend = () => {
      clearTimeout(stopTimer);
      resolve(request.status >= 200 && request.status < 300);
    };
    request.open("PUT", uploadUrl);
    request.setRequestHeader("Content-Type", file.type);
    waitAgain();
    request.send(file);
  });
}
