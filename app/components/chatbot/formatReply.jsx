import { cloneElement, isValidElement } from "react";
import Markdown from "react-markdown";

// Parse once, then reveal only visible text, never the Markdown delimiters.
export function formatReply(reply) {
    const tree = Markdown({ children: reply, skipHtml: true, disallowedElements: ["img"] });
    const segmenter = Intl.Segmenter && new Intl.Segmenter();
    let length = 0;

    function prepare(node) {
        const start = length;
        if (Array.isArray(node)) {
            const parts = node.map(prepare);
            return count => parts.map(render => render(count));
        }
        if (isValidElement(node)) {
            const children = prepare(node.props.children);
            return count => count > start ? cloneElement(node, {}, children(count)) : null;
        }
        if (typeof node !== "string" || !node.trim()) return () => node;
        const chars = segmenter ? Array.from(segmenter.segment(node), x => x.segment) : Array.from(node);
        length += chars.length;
        return count => {
            const end = count - start;
            if (end <= 0) return null;
            if (end >= chars.length + 6) return node;
            const prefix = Math.max(0, end - 6);
            return [chars.slice(0, prefix).join(""), ...chars.slice(prefix, end).map((char, i) =>
                <span key={start + prefix + i} className="chatbot__ink">{char}</span>
            )];
        };
    }
    const reveal = prepare(tree);
    return { tree, length, reveal };
}
