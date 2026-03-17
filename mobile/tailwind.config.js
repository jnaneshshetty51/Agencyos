/** @type {import('tailwindcss').Config} */
module.exports = {
    // NOTE: Update this to include the paths to all of your component files.
    content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    presets: [require("nativewind/preset")],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                sage: "#E2E8E4",
                lavender: "#E6E6FA",
                sand: "#F5F5DC",
                rose: "#FFF0F5",
                blue: "#F0F8FF"
            },
            fontFamily: {
                serif: ['System'], // placeholder for mobile serif
                mono: ['System'], // placeholder for mobile mono
            }
        },
    },
    plugins: [],
}
