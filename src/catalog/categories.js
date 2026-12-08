// Один раздел на тренажёр. Порядок разделов согласован владельцем.
export const categories = [
  { id: 'speech', title: 'Развитие речи', description: 'Тексты, образы и выразительная речь', caption: 'Учимся выражать мысли', icon: 'M5 5h22v15H15l-7 7v-7H5z M10 10h12 M10 15h8' },
  { id: 'literary-workshop', title: 'Литературная мастерская', description: 'Игры по литературе, произведениям и героям', caption: 'Исследуем мир книг', icon: 'M4 6h11c2 0 3 1 3 3 0-2 1-3 3-3h7v20h-7c-2 0-3 1-3 3 0-2-1-3-3-3H4z M18 9v20 M7 11h7 M7 16h7 M21 11h5 M21 16h5' },
  { id: 'ent', title: 'ЕНТ', description: 'Синтаксис, предложения и пунктуация', caption: 'Разбираемся в правилах', icon: 'M9 5h16v23H7V5h2 M12 3h8v5h-8z M11 15l2 2 4-4 M11 23h10' },
  { id: 'syntax', title: 'Синтаксис', description: 'От грамматической основы до сложного предложения', caption: 'Строим предложения', icon: 'M5 8h22 M5 16h22 M5 24h22 M9 5v6 M16 13v6 M23 21v6' },
  { id: 'reading-literacy', title: 'Грамотность чтения', description: 'Читаем тексты, ищем доказательства и делаем выводы', caption: 'Понимаем прочитанное', icon: 'M4 6h11c2 0 3 1 3 3 0-2 1-3 3-3h7v20h-7c-2 0-3 1-3 3 0-2-1-3-3-3H4z M18 9v20 M7 11h7 M7 16h7 M21 11h5 M21 16h5' },
  { id: 'tests', title: 'Тесты', description: 'Тренировочные тесты по русскому языку', caption: 'Проверяем знания', icon: 'M8 4h16v24H8z M12 10h8 M12 16h8 M12 22h5 M11 10l1 1 2-2' },
  { id: 'primary', title: 'Начальный уровень', description: 'Дни недели, месяцы, числа и истории', caption: 'Открываем русский язык', icon: 'M16 8C12 5 7 5 3 7v20c4-2 9-2 13 1 4-3 9-3 13-1V7c-4-2-9-2-13 1z M16 8v20 M7 12h5 M7 17h5 M20 12h5 M20 17h5' },
  { id: 'middle-level', title: 'Средний уровень', description: 'Падежи и грамматика в контексте', caption: 'Учимся применять правила', icon: 'M7 27h18 M9 27V8l7-4 7 4v19 M12 12h8 M12 17h8 M12 22h8' },
]

export const subcategories = [
  { id: 'listening', category: 'primary', title: 'Аудирование', description: 'Слушаем рассказы и выполняем задания' },
]

export function trainerCount(count) {
  const last = count % 10
  const lastTwo = count % 100
  const word = lastTwo >= 11 && lastTwo <= 14 ? 'тренажёров' : last === 1 ? 'тренажёр' : last >= 2 && last <= 4 ? 'тренажёра' : 'тренажёров'
  return `${count} ${word}`
}
