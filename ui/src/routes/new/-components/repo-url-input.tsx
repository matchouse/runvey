import { Input } from "@/components/ui/input";

export function RepoUrlInput() {
  return (
    <>
      <Input className="w-full h-10" placeholder="Paste the URL of a public Git repository" />
      <p className="text-muted-foreground text-sm text-center mt-4">
        You can also drag and drop a{" "}
        <label className="cursor-pointer text-foreground hover:text-foreground/80">
          file
          <input type="file" className="sr-only" />
        </label>{" "}
        or{" "}
        <label className="cursor-pointer text-foreground hover:text-foreground/80">
          folder
          {/* webkitdirectory isn't in React's input types, so it's passed via spread */}
          <input type="file" className="sr-only" {...{ webkitdirectory: "" }} />
        </label>
        .
      </p>
    </>
  );
}
