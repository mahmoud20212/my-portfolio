import { useId } from "react";

const Smiley = () => {
    const id = useId().replace(/:/g, "");
    return (
        <svg className="chatbot__smiley" viewBox="0 0 80 80" fill="none" aria-hidden="true">
            <defs>
                <radialGradient id={`${id}-pearl`} cx="48%" cy="46%" r="54%">
                    <stop offset="0" stopColor="#EFF1FC" />
                    <stop offset="0.68" stopColor="#E6EAF8" />
                    <stop offset="0.88" stopColor="#DCE1F2" />
                    <stop offset="1" stopColor="#C5CDE5" />
                </radialGradient>
                <linearGradient id={`${id}-hat`} x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#58616C" />
                    <stop offset="0.45" stopColor="#30353D" />
                    <stop offset="1" stopColor="#171B22" />
                </linearGradient>
                <radialGradient id={`${id}-eye`} cx="32%" cy="20%" r="80%">
                    <stop offset="0" stopColor="#55565B" />
                    <stop offset="0.4" stopColor="#202124" />
                    <stop offset="1" stopColor="#08090C" />
                </radialGradient>
                <radialGradient id={`${id}-shine`}>
                    <stop offset="0" stopColor="white" stopOpacity="0.8" />
                    <stop offset="1" stopColor="white" stopOpacity="0" />
                </radialGradient>
            </defs>
            <g className="chatbot__dot">
            <g className="chatbot__dot-body">
            <path d="M27 7C34 3 43 6 48 11C58 7 69 12 71 22C73 27 71 31 74 36C83 46 76 59 66 62C63 75 49 80 39 72C26 77 14 70 14 59C3 52 3 36 13 29C14 19 18 11 27 7Z"
                fill={`url(#${id}-pearl)`} stroke="#C5CDE5" strokeWidth="0.6" />
            <ellipse cx="26" cy="20" rx="13" ry="10" transform="rotate(-40 26 20)" fill={`url(#${id}-shine)`} />
            </g>
            <g className="chatbot__beret" transform="rotate(-17 37 15)">
                <path d="M14 15C17 6 54 4 61 13L58 19C46 23 26 24 16 20Z" fill="#20252C" />
                <path d="M11 15C9 8 22 0 39 0C53 0 65 5 64 11C63 18 47 22 31 22C19 22 12 20 11 15Z" fill={`url(#${id}-hat)`} stroke="#626B76" strokeWidth="0.6" />
                <path d="M37 1L36 -4" stroke="#363D46" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M17 10C24 4 39 3 49 5" stroke="#8A939D" strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" />
            </g>
            <g className="chatbot__gaze">
                <g className="chatbot__eye-expression">
                    <g className="chatbot__eyes">
                        <ellipse cx="33" cy="36" rx="3.5" ry="5.3" fill={`url(#${id}-eye)`} />
                        <ellipse cx="47" cy="36" rx="3.5" ry="5.3" fill={`url(#${id}-eye)`} />
                    </g>
                </g>
            </g>
            </g>
        </svg>
    );
};

export default Smiley;
