import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  Calculator as CalculatorIcon,
  Delete,
  RotateCcw,
  ArrowRightLeft,
  Ruler,
  Thermometer,
  Weight,
  Clock3,
  Flame,
  Snowflake,
  BookOpen,
  Sparkles,
} from 'lucide-react';

type Mode = 'calculator' | 'converter';
type Character = 'sukuna' | 'gojo';

const operators = ['+', '-', '*', '/'];
type AngleMode = 'DEG' | 'RAD';

const characterInfo: Record<Character, {
  name: string;
  title: string;
  epithet: string;
  portrait: string;
  secondaryPortrait: string;
  domain: string;
  description: string;
  techniques: string[];
}> = {
  sukuna: {
    name: 'Ryomen Sukuna',
    title: 'King of Curses',
    epithet: 'THE CURSE THAT RULES',
    portrait: '/images/sukuna1.jpeg',
    secondaryPortrait: '/images/sukuna2.jpeg',
    domain: 'Malevolent Shrine',
    description: 'An ancient sorcerer from the Heian era, feared across history for his overwhelming cursed energy and ruthless skill.',
    techniques: ['Cleave', 'Dismantle', 'Malevolent Shrine'],
  },
  gojo: {
    name: 'Satoru Gojo',
    title: 'The Honored One',
    epithet: 'THE STRONGEST OF TODAY',
    portrait: '/images/gojo2.jpeg',
    secondaryPortrait: '/images/gojo1.jpeg',
    domain: 'Unlimited Void',
    description: 'A modern jujutsu sorcerer born with the Limitless technique and Six Eyes, whose mastery of space is unmatched.',
    techniques: ['Limitless', 'Six Eyes', 'Infinity', 'Hollow Purple', 'Unlimited Void'],
  },
};

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return 'Error';
  return Number(value.toPrecision(12)).toString();
}

function evaluateExpression(expression: string): number {
  if (!/^[0-9+\-*/().\s^πe]+$/.test(expression)) throw new Error('Invalid expression');
  const prepared = expression
    .replace(/π/g, 'Math.PI')
    .replace(/\be\b/g, 'Math.E')
    .replace(/\^/g, '**');
  return Function(`"use strict"; const {abs,sqrt,pow}=Math; return (${prepared})`)();
}

function Calculator() {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [angleMode, setAngleMode] = useState<AngleMode>('DEG');

  const append = (value: string) => {
    if (justEvaluated) {
      if (operators.includes(value)) {
        setExpression(display + value);
        setDisplay(display);
      } else {
        setExpression('');
        setDisplay(value === '.' ? '0.' : value);
      }
      setJustEvaluated(false);
      return;
    }

    if (value === '.') {
      if (display.includes('.')) return;
      setDisplay(display === '0' ? '0.' : display + '.');
      setExpression((expression) => expression + (expression === '' ? '0.' : '.'));
      return;
    }

    if (operators.includes(value)) {
      if (expression === '' && display !== '0') setExpression(display + value);
      else setExpression((current) => current + value);
      setDisplay('0');
      return;
    }

    const next = display === '0' ? value : display + value;
    setDisplay(next);
    setExpression((current) => (current === '' ? value : current + value));
  };

  const clear = () => {
    setDisplay('0');
    setExpression('');
    setJustEvaluated(false);
  };

  const backspace = () => {
    if (justEvaluated) {
      clear();
      return;
    }
    setDisplay((current) => (current.length > 1 ? current.slice(0, -1) : '0'));
    setExpression((current) => (current.length > 1 ? current.slice(0, -1) : ''));
  };

  const calculate = () => {
    if (!expression) return;
    try {
      const value = formatNumber(evaluateExpression(expression));
      setDisplay(value);
      setExpression(expression);
      setJustEvaluated(true);
    } catch {
      setDisplay('Error');
      setExpression('');
      setJustEvaluated(true);
    }
  };

  const applyUnaryFunction = (operation: string) => {
    const value = Number(display);
    if (!Number.isFinite(value)) return;

    let result: number;
    if (operation === 'sin') result = angleMode === 'DEG' ? Math.sin(value * Math.PI / 180) : Math.sin(value);
    else if (operation === 'cos') result = angleMode === 'DEG' ? Math.cos(value * Math.PI / 180) : Math.cos(value);
    else if (operation === 'tan') result = angleMode === 'DEG' ? Math.tan(value * Math.PI / 180) : Math.tan(value);
    else if (operation === 'sqrt') result = Math.sqrt(value);
    else if (operation === 'log') result = Math.log10(value);
    else if (operation === 'ln') result = Math.log(value);
    else if (operation === 'square') result = value * value;
    else if (operation === 'factorial') {
      if (!Number.isInteger(value) || value < 0 || value > 170) {
        setDisplay('Error');
        setExpression('');
        setJustEvaluated(true);
        return;
      }
      result = 1;
      for (let index = 2; index <= value; index++) result *= index;
    } else return;

    const formatted = formatNumber(result);
    setDisplay(formatted);
    setExpression(formatted);
    setJustEvaluated(true);
  };

  const buttons = [
    ['AC', 'DEL', '%', '/'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '=', ''],
  ];

  const handleButton = (button: string) => {
    if (button === 'AC') clear();
    else if (button === 'DEL') backspace();
    else if (button === '=') calculate();
    else if (button === '%') {
      const value = formatNumber(Number(display) / 100);
      setDisplay(value);
      setExpression(value);
    } else if (['sin', 'cos', 'tan', 'sqrt', 'log', 'ln', 'square', 'factorial'].includes(button)) {
      applyUnaryFunction(button);
    } else if (button === 'π') {
      setDisplay('3.14159265359');
      setExpression(justEvaluated ? 'π' : (expression || '') + 'π');
      setJustEvaluated(false);
    } else if (button === 'e') {
      setDisplay('2.71828182846');
      setExpression(justEvaluated ? 'e' : (expression || '') + 'e');
      setJustEvaluated(false);
    } else if (button === 'xʸ') {
      setExpression((expression || display) + '^');
      setDisplay('0');
      setJustEvaluated(false);
    } else append(button);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, select, textarea')) return;

      const keyMap: Record<string, string> = {
        Enter: '=',
        '=': '=',
        Backspace: 'DEL',
        Escape: 'AC',
        '^': 'xʸ',
      };
      const button = keyMap[event.key] ?? event.key;
      if (/^[0-9.]$/.test(button) || operators.includes(button) || ['=', 'DEL', 'AC', '%', 'xʸ'].includes(button)) {
        event.preventDefault();
        handleButton(button);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [display, expression, justEvaluated, angleMode]);

  return (
    <div className="calculator-grid">
      <div className="display">
        <div className="display-meta">
          <span>CURSED ENERGY OUTPUT</span>
          <span className="energy-status">JUJUTSU CALCULATION SYSTEM</span>
        </div>
        <div className="display-expression">{expression || '\u00A0'}</div>
        <div className="display-value" aria-live="polite" aria-atomic="true">{display}</div>
      </div>
      <div className="science-keypad" aria-label="Scientific functions">
        {[
          ['sin', 'cos', 'tan', 'sqrt', 'π', 'e'],
          ['log', 'ln', 'square', 'xʸ', 'factorial', angleMode],
        ].flat().map((button) => (
          <button
            key={button}
            className={`science-key ${button === angleMode ? 'angle-key' : ''}`}
            onClick={() => button === 'DEG' || button === 'RAD'
              ? setAngleMode((current) => current === 'DEG' ? 'RAD' : 'DEG')
              : handleButton(button)}
            aria-label={button === 'square' ? 'Square' : button === 'factorial' ? 'Factorial' : button}
          >
            {button === 'square' ? 'x²' : button === 'factorial' ? 'n!' : button}
          </button>
        ))}
      </div>
      <div className="keypad">
        {buttons.flat().map((button, index) =>
          button === '' ? (
            <span key={`empty-${index}`} />
          ) : (
            <button
              key={`${button}-${index}`}
              className={`key ${operators.includes(button) ? 'key-operator' : ''} ${button === '=' ? 'key-equals' : ''} ${button === 'AC' ? 'key-clear' : ''} ${button === 'DEL' ? 'key-backspace' : ''}`}
              onClick={() => handleButton(button)}
              aria-label={button === 'DEL' ? 'Delete' : button}
            >
              {button === 'DEL' ? <Delete size={20} /> : button}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

type UnitCategory = 'length' | 'temperature' | 'weight' | 'time';

const unitGroups: Record<UnitCategory, { label: string; icon: typeof Ruler; units: Record<string, number> }> = {
  length: {
    label: 'Length',
    icon: Ruler,
    units: { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Millimeter: 0.001, Mile: 1609.344, Yard: 0.9144, Foot: 0.3048, Inch: 0.0254 },
  },
  temperature: {
    label: 'Temperature',
    icon: Thermometer,
    units: { Celsius: 1, Fahrenheit: 1, Kelvin: 1 },
  },
  weight: {
    label: 'Weight',
    icon: Weight,
    units: { Kilogram: 1, Gram: 0.001, Pound: 0.45359237, Ounce: 0.028349523125, Ton: 1000 },
  },
  time: {
    label: 'Time',
    icon: Clock3,
    units: { Second: 1, Minute: 60, Hour: 3600, Day: 86400, Week: 604800 },
  },
};

function convertTemperature(value: number, from: string, to: string): number {
  const celsius = from === 'Fahrenheit' ? (value - 32) * 5 / 9 : from === 'Kelvin' ? value - 273.15 : value;
  if (to === 'Fahrenheit') return celsius * 9 / 5 + 32;
  if (to === 'Kelvin') return celsius + 273.15;
  return celsius;
}

function Converter() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [input, setInput] = useState('1');
  const [from, setFrom] = useState('Meter');
  const [to, setTo] = useState('Kilometer');

  const changeCategory = (next: UnitCategory) => {
    setCategory(next);
    const units = Object.keys(unitGroups[next].units);
    setFrom(units[0]);
    setTo(units[1] ?? units[0]);
  };

  const result = useMemo(() => {
    const value = Number(input);
    if (!Number.isFinite(value)) return 'Enter a number';
    const converted = category === 'temperature'
      ? convertTemperature(value, from, to)
      : value * unitGroups[category].units[from] / unitGroups[category].units[to];
    return formatNumber(converted);
  }, [category, input, from, to]);

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className="converter">
      <div className="category-tabs" role="tablist" aria-label="Converter category">
        {(Object.keys(unitGroups) as UnitCategory[]).map((key) => {
          const item = unitGroups[key];
          const Icon = item.icon;
          return (
            <button
              key={key}
              className={category === key ? 'category-active' : ''}
              onClick={() => changeCategory(key)}
              role="tab"
              aria-selected={category === key}
            >
              <Icon size={17} />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="conversion-card">
        <label>
          <span>From</span>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            inputMode="decimal"
            aria-label="Value to convert"
          />
          <select value={from} onChange={(event) => setFrom(event.target.value)} aria-label="From unit">
            {Object.keys(unitGroups[category].units).map((unit) => <option key={unit}>{unit}</option>)}
          </select>
        </label>

        <button className="swap-button" onClick={swap} aria-label="Swap units">
          <ArrowRightLeft size={20} />
        </button>

        <label>
          <span>To</span>
          <div className="result" aria-live="polite">{result}</div>
          <select value={to} onChange={(event) => setTo(event.target.value)} aria-label="To unit">
            {Object.keys(unitGroups[category].units).map((unit) => <option key={unit}>{unit}</option>)}
          </select>
        </label>
      </div>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<Mode>('calculator');
  const [resetKey, setResetKey] = useState(0);
  const [domainExpansion, setDomainExpansion] = useState(false);
  const [character, setCharacter] = useState<Character>('sukuna');
  const [loreOpen, setLoreOpen] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);
  const calculatorRef = useRef<HTMLDivElement>(null);
  const characterData = characterInfo[character];

  const updateTilt = (event: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    const sensitivity = event.pointerType === 'touch' ? 0.6 : 2.4;
    calculatorRef.current?.style.setProperty('--tilt-x', `${-y * sensitivity}deg`);
    calculatorRef.current?.style.setProperty('--tilt-y', `${x * sensitivity}deg`);
    sceneRef.current?.style.setProperty('--parallax-x', `${x * -18}px`);
    sceneRef.current?.style.setProperty('--parallax-y', `${y * -14}px`);
  };

  const resetTilt = () => {
    calculatorRef.current?.style.setProperty('--tilt-x', '0deg');
    calculatorRef.current?.style.setProperty('--tilt-y', '0deg');
    sceneRef.current?.style.setProperty('--parallax-x', '0px');
    sceneRef.current?.style.setProperty('--parallax-y', '0px');
  };

  return (
    <main className={`app-shell ${domainExpansion ? 'domain-mode' : ''} ${character === 'gojo' ? 'gojo-mode' : ''}`}>
      <div
        ref={sceneRef}
        className="scene-layout"
        onPointerMove={updateTilt}
        onPointerLeave={resetTilt}
        onPointerUp={resetTilt}
      >
        <aside className="character-stage" aria-label={`${characterData.name} character artwork`}>
          <div className="portrait-halo" />
          <img
            key={characterData.portrait}
            className="character-portrait"
            src={characterData.portrait}
            alt={`${characterData.name}, ${characterData.title}`}
          />
          <img
            key={characterData.secondaryPortrait}
            className="character-secondary"
            src={characterData.secondaryPortrait}
            alt=""
            aria-hidden="true"
          />
          <div className="portrait-vignette" />
          <div className="character-caption">
            <span className="character-kanji" aria-hidden="true">{character === 'sukuna' ? '宿儺' : '五条'}</span>
            <span className="character-epithet">{characterData.epithet}</span>
            <h2>{characterData.name}</h2>
            <p>{characterData.title}</p>
          </div>
          <div className="character-seal" aria-hidden="true">
            <Sparkles size={16} />
            <span>{character === 'sukuna' ? 'RYOMEN' : 'LIMITLESS'}</span>
          </div>
        </aside>

        <section
          ref={calculatorRef}
          className="tool-card"
        >
          <header>
            <div className="brand">
              <div className="brand-icon"><CalculatorIcon size={21} /></div>
              <div>
                <span className="brand-japanese" aria-label="Jujutsu Kaisen">呪術廻戦</span>
                <h1>Sukuna Calc & Convert</h1>
                <p>Jujutsu Calculator</p>
              </div>
            </div>
            {mode === 'calculator' && (
              <button className="reset-button" onClick={() => setResetKey((current) => current + 1)} aria-label="Reset calculator">
                <RotateCcw size={18} />
              </button>
            )}
          </header>

          <div className="character-switcher" role="group" aria-label="Choose character theme">
            <button
              className={character === 'sukuna' ? 'character-selected' : ''}
              onClick={() => setCharacter('sukuna')}
              aria-pressed={character === 'sukuna'}
            >
              Sukuna
            </button>
            <span className="switch-divider" aria-hidden="true">/</span>
            <button
              className={character === 'gojo' ? 'character-selected' : ''}
              onClick={() => setCharacter('gojo')}
              aria-pressed={character === 'gojo'}
            >
              Gojo
            </button>
            <button
              className="lore-trigger"
              onClick={() => setLoreOpen((open) => !open)}
              aria-expanded={loreOpen}
              aria-controls="character-lore"
              aria-label={loreOpen ? 'Close character information' : 'Open character information'}
            >
              <BookOpen size={16} />
              <span>Lore</span>
            </button>
          </div>

          {loreOpen && (
            <section id="character-lore" className="lore-panel" aria-live="polite">
              <div className="lore-heading">
                <div>
                  <span>JUJUTSU ARCHIVE</span>
                  <h2>{characterData.name}</h2>
                </div>
                <span className="lore-rank">{characterData.title}</span>
              </div>
              <p>{characterData.description}</p>
              <div className="technique-list" aria-label="Known techniques">
                {characterData.techniques.map((technique) => <span key={technique}>{technique}</span>)}
              </div>
            </section>
          )}

          <nav className="mode-tabs" aria-label="Tool mode">
            <button className={mode === 'calculator' ? 'active' : ''} onClick={() => setMode('calculator')}>
              <CalculatorIcon size={18} /> Calculator
            </button>
            <button className={mode === 'converter' ? 'active' : ''} onClick={() => setMode('converter')}>
              <ArrowRightLeft size={18} /> Converter
            </button>
          </nav>

          <div className="energy-controls" aria-label="Visual themes">
            <button
              className={`energy-toggle domain-toggle ${domainExpansion ? 'energy-active' : ''}`}
              onClick={() => setDomainExpansion((active) => !active)}
              aria-pressed={domainExpansion}
            >
              {character === 'sukuna' ? <Flame size={15} /> : <Snowflake size={15} />}
              <span>{domainExpansion ? characterData.domain : 'Domain Expansion'}</span>
            </button>
          </div>

          {domainExpansion && (
            <div className="domain-banner" role="status">
              DOMAIN EXPANSION <strong>{characterData.domain}</strong>
            </div>
          )}

          {mode === 'calculator' ? <Calculator key={resetKey} /> : <Converter />}
          <footer className="app-footer">
            <span className="footer-mark" aria-hidden="true">✦</span>
            <span>{domainExpansion ? `${characterData.domain.toUpperCase()} · ACTIVE` : `${characterData.name.toUpperCase()} · CURSED TECHNIQUE READY`}</span>
            <span className="footer-mark" aria-hidden="true">✦</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
