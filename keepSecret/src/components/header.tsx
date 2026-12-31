import ConnStatusBar from "../mobilecomponents/connstatusbar"
import { SlidersHorizontal ,SunDim} from "lucide-react"

interface HeaderProps {
  toggleFilters: () => void;
}

const Header = ({toggleFilters}:HeaderProps) => {

  return (
    <>
          <header className="flex  w-full relative top-0.1 items-center justify-between gap-2 px-2 sm:px-4 py-2 border-b border-amber-500/40 shrink-0">
              <button
                  onClick={ toggleFilters}
                  aria-label="Open Filters"
                  className="inline-flex xl:hidden items-center gap-1.5 rounded-full bg-amber-800 p-2 text-xs font-medium text-amber-50 active:scale-95 transition-transform"
              >
                  <SlidersHorizontal size={20} />

              </button>


              <ConnStatusBar />
              <button
                  onClick={() => console.log("changetheem")}
                  aria-label="switch theme"
                  className="inline-flex  items-center gap-1.5 rounded-full bg-amber-800 p-2 text-xs font-medium text-amber-50 active:scale-95 transition-transform"
              >
                <SunDim size={20}/>
                  

              </button>
              </header>
    </>
  )
}

export default Header