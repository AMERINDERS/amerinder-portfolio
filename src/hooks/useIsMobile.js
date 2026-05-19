import { useState, useEffect } from "react"

export function useIsMobile(breakpoint = 768) {
    const[isMobile, setIsMobile] = useState(
        ()=> window.innerWidth < breakpoint// lazy initialization
    )

    useEffect(() => {
        const handler = () => setIsMobile(window.innerWidth < breakpoint)
        window.addEventListener("resize", handler)
        return () => window.removeEventListener("resize", handler) // cleanup function to remove the event listener when the component unmounts
    }, [breakpoint]) // dependency array to re-run the effect if the breakpoint changes
    return isMobile
}
