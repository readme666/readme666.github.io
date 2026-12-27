-- Keep display math on its own lines for remark-math. KaTeX numbers equation,
-- align and gather rows, so resolve text references in a second pass.
local labels = {}
local number, display = 0, 0

local function math_block(math)
  if math.mathtype ~= 'DisplayMath' then return end
  display = display + 1
  local id = 'tex-display-' .. display
  local tex = math.text:match('^%s*(.-)%s*$')
  local env = tex:match('^\\begin{([%a*]+)}')
  local numbered = env == 'equation' or env == 'gather' or env == 'align' or env == 'alignat'
  local linked = false

  local function register(row)
    local tag = row:match('\\tag{([^{}]+)}')
    if numbered and not tag and not row:find('\\notag') and not row:find('\\nonumber') then
      number = number + 1
      tag = tostring(number)
    end
    for key in row:gmatch('\\label{([^{}]+)}') do
      if not tag then error('Use a numbered equation for ' .. key) end
      if labels[key] then error('Duplicate equation label ' .. key) end
      labels[key] = { id = id, tag = tag }
      linked = true
    end
  end

  if env == 'align' or env == 'alignat' or env == 'gather' then
    -- Ignore inner row breaks (matrices, cases, etc.) and the final row break.
    -- Lua's balanced match uses two sentinel bytes in this counting copy only.
    local rows = tex:gsub('^\\begin{' .. env .. '}', ''):gsub('\\end{' .. env .. '}$', '')
    rows = rows:gsub('\\begin{[%a*]+}', '\1'):gsub('\\end{[%a*]+}', '\2')
    rows = rows:gsub('%b\1\2', 'nested'):gsub('\\\\%s*$', '')
    for row in (rows .. '\\\\'):gmatch('(.-)\\\\') do register(row) end
  else
    register(tex)
  end
  tex = tex:gsub('\\label{[^{}]+}', '')
  local block = '$$\n' .. tex .. '\n$$'
  if linked then
    block = '<div id="' .. id .. '">\n\n' .. block .. '\n\n</div>'
  end
  return pandoc.RawInline('commonmark', '\n\n' .. block .. '\n\n')
end

-- With raw_tex enabled, unknown commands survive parsing. Report them instead
-- of silently losing text, except for print-only layout and the page title.
local skip = { maketitle=true, newpage=true, clearpage=true, noindent=true, tableofcontents=true }
local function raw_tex(el)
  if el.format ~= 'latex' and el.format ~= 'tex' then return end
  local command = el.text:match('^\\(%a+)%s*$')
  if command and skip[command] then return {} end
  local kind, key = el.text:match('^\\(%a+)%s*{([^{}]+)}%s*$')
  if kind ~= 'eqref' and kind ~= 'ref' then
    error('Unsupported LaTeX in article body: ' .. el.text:sub(1, 100))
  end
  local label = labels[key]
  if not label then error('Unknown equation label ' .. key) end
  local text = kind == 'eqref' and '(' .. label.tag .. ')' or label.tag
  return pandoc.Link(pandoc.Str(text), '#' .. label.id)
end

function Pandoc(doc)
  local meta = {
    title = pandoc.utils.stringify(doc.meta.title or ''),
    date = pandoc.utils.stringify(doc.meta.date or '')
  }
  doc = doc:walk({ Math = math_block }):walk({ RawInline = raw_tex, RawBlock = raw_tex })
  -- The loader consumes the first line before passing the body to Astro.
  table.insert(doc.blocks, 1, pandoc.RawBlock('commonmark', pandoc.json.encode(meta)))
  return doc
end
