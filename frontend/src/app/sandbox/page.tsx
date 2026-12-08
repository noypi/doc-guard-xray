import { SandboxProvider } from "@/components/sandbox/SandboxContext";
import SandboxWorkspaceContent from "./SandboxWorkspaceContent";

export default function SandboxPage() {
    return (
        <SandboxProvider>
            <SandboxWorkspaceContent />
        </SandboxProvider>
    );
}