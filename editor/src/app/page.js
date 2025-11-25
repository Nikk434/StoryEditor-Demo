'use client'
import { useState, useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Highlight from '@tiptap/extension-highlight'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import TextAlign from '@tiptap/extension-text-align'
import Heading from '@tiptap/extension-heading'

const TREATMENT_SECTIONS = [
  {
    id: 'title-page',
    title: 'Title Page',
    description: 'Project name, writer\'s name, contact info',
    placeholder: 'Enter your project title, name, and contact information...',
    minWords: 5
  },
  {
    id: 'logline',
    title: 'Logline',
    description: '1–2 sentences summarizing the hook',
    placeholder: 'Write a compelling 1-2 sentence summary that captures the essence of your story...',
    minWords: 10
  },
  {
    id: 'synopsis',
    title: 'Synopsis',
    description: '1–3 paragraphs covering the full arc',
    placeholder: 'Provide a 1-3 paragraph overview covering the complete story arc...',
    minWords: 30
  },
  {
    id: 'characters',
    title: 'Characters',
    description: 'Short bios of major characters',
    placeholder: 'Describe your main characters with brief biographical information...',
    minWords: 25
  },
  {
    id: 'story',
    title: 'Story',
    description: '2–10 pages narrating the entire plot in present tense',
    placeholder: 'Write the complete story narrative in present tense, describing all major plot events without dialogue formatting...',
    minWords: 200
  },
  {
    id: 'tone-style',
    title: 'Tone & Style Notes',
    description: 'References to similar works, visual style (Optional)',
    placeholder: 'Describe the tone, style, and any reference works that capture the mood you\'re aiming for...',
    minWords: 15
  }
]

const EDITOR_EXTENSIONS = [
  StarterKit.configure({
    heading: false,
    history: { depth: 100 },
    paragraph: {
      HTMLAttributes: {
        style: 'margin: 8px 0; line-height: 1.5;'
      },
    },
    bulletList: {
      HTMLAttributes: {
        style: 'margin: 8px 0; padding-left: 24px; list-style-type: disc;'
      },
    },
    orderedList: {
      HTMLAttributes: {
        style: 'margin: 8px 0; padding-left: 24px; list-style-type: decimal;'
      },
    },
    listItem: {
      HTMLAttributes: {
        style: 'margin: 4px 0;'
      },
    },
    bold: {
      HTMLAttributes: {
        style: 'font-weight: bold;'
      },
    },
    italic: {
      HTMLAttributes: {
        style: 'font-style: italic;'
      },
    },
  }),
  Heading.extend({
    renderHTML({ node, HTMLAttributes }) {
      const level = node.attrs.level
      const styles = {
        1: 'font-size: 2em; font-weight: bold; margin: 16px 0 8px 0; line-height: 1.3;',
        2: 'font-size: 1.5em; font-weight: bold; margin: 16px 0 8px 0; line-height: 1.3;',
        3: 'font-size: 1.25em; font-weight: bold; margin: 16px 0 8px 0; line-height: 1.3;',
        4: 'font-size: 1.1em; font-weight: bold; margin: 16px 0 8px 0; line-height: 1.3;',
      }
      return [`h${level}`, { ...HTMLAttributes, style: styles[level] }, 0]
    },
  }).configure({ levels: [1, 2, 3, 4] }),
  Underline.configure({
    HTMLAttributes: { style: 'text-decoration: underline;' },
  }),
  Highlight.configure({
    HTMLAttributes: { style: 'background-color: yellow; padding: 2px 4px; border-radius: 2px;' },
  }),
  Subscript.configure({
    HTMLAttributes: { style: 'vertical-align: sub; font-size: smaller;' },
  }),
  Superscript.configure({
    HTMLAttributes: { style: 'vertical-align: super; font-size: smaller;' },
  }),
  TextAlign.configure({
    types: ['heading', 'paragraph'],
  }),
]

const TOOLBAR_BUTTONS = [
  {
    type: 'group', items: [
      { id: 'undo', label: 'Undo', action: (editor) => editor.chain().focus().undo().run(), canExecute: (editor) => editor.can().undo() },
      { id: 'redo', label: 'Redo', action: (editor) => editor.chain().focus().redo().run(), canExecute: (editor) => editor.can().redo() }
    ]
  },
  {
    type: 'group', items: [
      { id: 'h1', label: 'H1', action: (editor) => editor.chain().focus().toggleHeading({ level: 1 }).run(), isActive: (editor) => editor.isActive('heading', { level: 1 }) },
      { id: 'h2', label: 'H2', action: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(), isActive: (editor) => editor.isActive('heading', { level: 2 }) },
      { id: 'h3', label: 'H3', action: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(), isActive: (editor) => editor.isActive('heading', { level: 3 }) },
      { id: 'h4', label: 'H4', action: (editor) => editor.chain().focus().toggleHeading({ level: 4 }).run(), isActive: (editor) => editor.isActive('heading', { level: 4 }) }
    ]
  },
  {
    type: 'group', items: [
      { id: 'bulletList', label: '• List', action: (editor) => editor.chain().focus().toggleBulletList().run(), isActive: (editor) => editor.isActive('bulletList') },
      { id: 'orderedList', label: '1. List', action: (editor) => editor.chain().focus().toggleOrderedList().run(), isActive: (editor) => editor.isActive('orderedList') }
    ]
  },
  {
    type: 'group', items: [
      { id: 'bold', label: 'B', action: (editor) => editor.chain().focus().toggleBold().run(), isActive: (editor) => editor.isActive('bold'), style: { fontWeight: 'bold' } },
      { id: 'italic', label: 'I', action: (editor) => editor.chain().focus().toggleItalic().run(), isActive: (editor) => editor.isActive('italic'), style: { fontStyle: 'italic' } },
      { id: 'underline', label: 'U', action: (editor) => editor.chain().focus().toggleUnderline().run(), isActive: (editor) => editor.isActive('underline'), style: { textDecoration: 'underline' } }
    ]
  },
  {
    type: 'group', items: [
      { id: 'highlight', label: 'Highlight', action: (editor) => editor.chain().focus().toggleHighlight().run(), isActive: (editor) => editor.isActive('highlight') }
    ]
  },
  {
    type: 'group', items: [
      { id: 'subscript', label: 'X₂', action: (editor) => editor.chain().focus().toggleSubscript().run(), isActive: (editor) => editor.isActive('subscript') },
      { id: 'superscript', label: 'X²', action: (editor) => editor.chain().focus().toggleSuperscript().run(), isActive: (editor) => editor.isActive('superscript') }
    ]
  },
  {
    type: 'group', items: [
      { id: 'align-left', label: 'Left', action: (editor) => editor.chain().focus().setTextAlign('left').run(), isActive: (editor) => editor.isActive({ textAlign: 'left' }) },
      { id: 'align-center', label: 'Center', action: (editor) => editor.chain().focus().setTextAlign('center').run(), isActive: (editor) => editor.isActive({ textAlign: 'center' }) },
      { id: 'align-right', label: 'Right', action: (editor) => editor.chain().focus().setTextAlign('right').run(), isActive: (editor) => editor.isActive({ textAlign: 'right' }) },
      { id: 'align-justify', label: 'Justified', action: (editor) => editor.chain().focus().setTextAlign('justify').run(), isActive: (editor) => editor.isActive({ textAlign: 'justify' }) }
    ]
  }
]

function ToolbarButton({ button, editor }) {
  const isActive = button.isActive ? button.isActive(editor) : false
  const canExecute = button.canExecute ? button.canExecute(editor) : true

  return (
    <button
      onClick={() => button.action(editor)}
      disabled={!canExecute}
      className={`px-3 py-1.5 text-sm border rounded ${isActive
        ? 'bg-blue-50 border-blue-200 text-blue-700'
        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
        } ${!canExecute ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      style={button.style}
    >
      {button.label}
    </button>
  )
}

function Toolbar({ editor }) {
  return (
    <div className="flex flex-wrap gap-1 p-3 bg-gray-50 border-b border-gray-200">
      {TOOLBAR_BUTTONS.map((group, groupIndex) => (
        <div key={groupIndex} className="flex gap-1">
          {group.items.map((button) => (
            <ToolbarButton key={button.id} button={button} editor={editor} />
          ))}
          {groupIndex < TOOLBAR_BUTTONS.length - 1 && (
            <div className="w-px h-6 bg-gray-300 mx-2" />
          )}
        </div>
      ))}
    </div>
  )
}

function SectionHeader({ section, wordCount, progress }) {
  return (
    <div className="p-4 bg-gray-50 border-b border-gray-200">
      <h3 className="text-xl font-bold mb-2">{section.title}</h3>
      <p className="text-gray-600 text-sm mb-3">{section.description}</p>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${progress >= 100 ? 'bg-green-500' : 'bg-blue-500'
              }`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <span className="text-xs text-gray-500 min-w-20">
          {wordCount}/{section.minWords} words
        </span>
      </div>
    </div>
  )
}

function SectionNavigation({ sections, currentIndex, wordCounts, onSectionChange }) {
  const isComplete = (sectionId) => {
    const section = sections.find(s => s.id === sectionId)
    const wordCount = wordCounts[sectionId] || 0
    return wordCount >= section.minWords
  }

  const canAccessSection = (index) => {
    if (index <= currentIndex) return true
    return sections.slice(0, index).every(section => isComplete(section.id))
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 mb-4">
      {sections.map((section, index) => {
        const completed = isComplete(section.id)
        const current = index === currentIndex
        const accessible = canAccessSection(index)

        return (
          <button
            key={section.id}
            onClick={() => accessible && onSectionChange(index)}
            disabled={!accessible}
            className={`p-2 text-xs rounded-md border transition-colors ${current
              ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold'
              : completed
                ? 'border-green-300 bg-green-50 text-green-700'
                : accessible
                  ? 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
          >
            {completed && '✓ '}{section.title}
          </button>
        )
      })}
    </div>
  )
}

function NavigationButtons({ currentIndex, sectionsLength, canProceed, onPrevious, onNext }) {
  const isFirst = currentIndex === 0
  const isLast = currentIndex === sectionsLength - 1

  return (
    <div className="flex justify-between p-3 border-t border-gray-200 bg-gray-50">
      <button
        onClick={onPrevious}
        disabled={isFirst}
        className={`px-4 py-2 text-sm rounded-md border ${isFirst
          ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
          }`}
      >
        Previous
      </button>

      <button
        onClick={onNext}
        disabled={isLast || !canProceed}
        className={`px-4 py-2 text-sm rounded-md border ${(isLast || !canProceed)
          ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
          : 'border-blue-300 bg-blue-500 text-white hover:bg-blue-600'
          }`}
      >
        {isLast ? 'Finish' : 'Next'}
      </button>
    </div>
  )
}

export default function TreatmentEditor() {
  const [currentSection, setCurrentSection] = useState(0)
  const [sectionContent, setSectionContent] = useState({})
  const [sectionWordCounts, setSectionWordCounts] = useState({})
  const currentSectionData = TREATMENT_SECTIONS[currentSection]

  const editor = useEditor({
    extensions: EDITOR_EXTENSIONS,
    content: sectionContent[currentSectionData.id] || '',
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'focus:outline-none min-h-48 p-4',
        style: 'background: white; border: none;'
      }
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      const text = editor.getText()
      const wordCount = text.trim().split(/\s+/).filter(word => word.length > 0).length

      setSectionContent(prev => ({
        ...prev,
        [currentSectionData.id]: html
      }))

      setSectionWordCounts(prev => ({
        ...prev,
        [currentSectionData.id]: wordCount
      }))
    }
  })

  useEffect(() => {
    if (editor && currentSectionData) {
      const content = sectionContent[currentSectionData.id] || ''
      editor.commands.setContent(content)
    }
  }, [currentSection, editor])

  const currentWordCount = sectionWordCounts[currentSectionData.id] || 0
  const progress = (currentWordCount / currentSectionData.minWords) * 100
  const canProceed = currentWordCount >= currentSectionData.minWords

  const handleSectionChange = (index) => {
    setCurrentSection(index)
  }

  const handlePrevious = () => {
    if (currentSection > 0) {
      setCurrentSection(currentSection - 1)
    }
  }

  const handleNext = () => {
    if (currentSection < TREATMENT_SECTIONS.length - 1 && canProceed) {
      setCurrentSection(currentSection + 1)
    }
  }

  const handleExport = () => {
    const data = {
      sections: sectionContent,
      wordCounts: sectionWordCounts,
      completedSections: TREATMENT_SECTIONS.filter(section =>
        (sectionWordCounts[section.id] || 0) >= section.minWords
      ).map(s => s.id),
      metadata: {
        totalWords: Object.values(sectionWordCounts).reduce((a, b) => a + b, 0),
        exportedAt: new Date().toISOString()
      }
    }
    console.log('Exported data:', data)
    alert('Treatment exported! Check console for data.')
  }

  if (!editor) {
    return (
      <div className="w-full max-w-4xl mx-auto p-4">
        <div className="h-32 bg-gray-100 animate-pulse rounded-lg"></div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto font-sans text-black">
      <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-2xl font-bold">Script Treatment</h2>
          <span className="text-sm text-gray-500">
            Section {currentSection + 1} of {TREATMENT_SECTIONS.length}
          </span>
        </div>

        <SectionNavigation
          sections={TREATMENT_SECTIONS}
          currentIndex={currentSection}
          wordCounts={sectionWordCounts}
          onSectionChange={handleSectionChange}
        />
      </div>

      <div className="border-2 border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
        <SectionHeader
          section={currentSectionData}
          wordCount={currentWordCount}
          progress={progress}
        />

        <Toolbar editor={editor} />

        <div className="bg-white min-h-48 text-black">
          <EditorContent editor={editor} />
        </div>

        <NavigationButtons
          currentIndex={currentSection}
          sectionsLength={TREATMENT_SECTIONS.length}
          canProceed={canProceed}
          onPrevious={handlePrevious}
          onNext={handleNext}
        />

        <div className="p-3 border-t border-gray-200 bg-gray-50 flex gap-2">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-green-500 text-white rounded-md text-sm hover:bg-green-600"
          >
            Export Treatment
          </button>
        </div>
      </div>
    </div>
  )
}