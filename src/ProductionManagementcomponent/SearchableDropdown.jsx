import { useState, useEffect, useRef } from "react"
import { FiPlus } from "react-icons/fi"

export const SearchableDropdown = ({
  options,
  selectedValue,
  onSelect,
  placeholder,
  disabled = false,
  getOptionLabel = (option) => option,
  getOptionValue = (option) => option,
  addButtonOnClick,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const dropdownRef = useRef(null)

  const filteredOptions = options.filter((option) => {
    const label = getOptionLabel(option).toLowerCase()
    return label.includes(searchTerm.toLowerCase())
  })

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
        setSearchTerm("")
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const handleSelect = (option) => {
    onSelect(getOptionValue(option))
    setIsOpen(false)
    setSearchTerm("")
  }

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
      if (!isOpen) {
        setSearchTerm("")
      }
    }
  }

  const selectedLabel = selectedValue
    ? getOptionLabel(options.find((opt) => getOptionValue(opt) === selectedValue) || selectedValue)
    : placeholder

  return (
    <div className="fabwrap-searchable-dropdown" ref={dropdownRef}>
      <div
        className={`fabwrap-dropdown-select ${disabled ? "disabled" : ""}`}
        onClick={toggleDropdown}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          backgroundColor: disabled ? "#f7fafc" : "white",
          color: disabled ? "#a0aec0" : "inherit",
        }}
      >
        {selectedLabel}
      </div>
      {isOpen && !disabled && (
        <div className="fabwrap-dropdown-menu">
          <div className="fabwrap-dropdown-search">
            {addButtonOnClick ? (
              <div className="search_with_icon">
                <input
                  type="text"
                  placeholder={`Search ${placeholder.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="fabwrap-search-input"
                  autoFocus
                />
                <button className="fabwrap-add-button" onClick={addButtonOnClick}>
                  <FiPlus size={18} />
                </button>
              </div>
            ) : (
              <input
                type="text"
                placeholder={`Search ${placeholder.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="fabwrap-search-input"
                autoFocus
              />
            )}
          </div>
          <div className="fabwrap-dropdown-options">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <div key={index} className="fabwrap-dropdown-option" onClick={() => handleSelect(option)}>
                  {getOptionLabel(option)}
                </div>
              ))
            ) : (
              <div className="fabwrap-dropdown-no-options">No options found</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}