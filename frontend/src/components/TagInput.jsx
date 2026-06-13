import { useState } from 'react'

import Input from './Input.jsx'

function normalizeTag(value) {
  return value.trim().replace(/\s+/g, ' ')
}

function TagInput({ tags, onChange, placeholder }) {
  const [value, setValue] = useState('')

  function addTag(rawValue) {
    const nextTag = normalizeTag(rawValue)

    if (!nextTag) {
      return
    }

    if (tags.some((tag) => tag.toLowerCase() === nextTag.toLowerCase())) {
      setValue('')
      return
    }

    onChange([...tags, nextTag])
    setValue('')
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      addTag(value)
    }
  }

  function handleBlur() {
    if (value.trim()) {
      addTag(value)
    }
  }

  function removeTag(tagToRemove) {
    onChange(tags.filter((tag) => tag !== tagToRemove))
  }

  return (
    <div className="space-y-3">
      <Input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={placeholder}
      />
      <div className="flex min-h-7 flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/20 px-3 py-1 text-sm text-accent"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-accent transition-opacity duration-200 hover:opacity-80"
              aria-label={`Remove ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}

export default TagInput
