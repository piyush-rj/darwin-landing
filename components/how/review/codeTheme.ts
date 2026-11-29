import type { CSSProperties } from "react";

const DARWIN_DARK = {
    "--code-plain": "#e6e6e6",
    "--code-comment": "#637777",
    "--code-punctuation": "#c792ea",
    "--code-operator": "#7fdbca",
    "--code-keyword": "#7fdbca",
    "--code-string": "#addb67",
    "--code-number": "#f78c6c",
    "--code-function": "#22b7c7",
    "--code-class-name": "#ffcb8b",
    "--code-property": "#80cbc4",
    "--code-variable": "#d6deeb",
};

export function codeThemeVars(): CSSProperties {
    return DARWIN_DARK as CSSProperties;
}
