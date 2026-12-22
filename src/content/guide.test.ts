import { answerQuestion } from './guide'
test.each([
  ['What did he study?', 'Education'],
  ['Where has he worked?', 'Experience'],
  ['Which ML projects?', 'Machine learning'],
  ['How can I hire him?', 'Contact'],
  ['What has he built with Go?', 'E-Government Platform'],
  ['Where is Muhsin based?', 'Location'],
  ['What languages does he speak?', 'Spoken languages'],
  ['How much does he charge?', undefined],
])('%s', (query, title) => expect(answerQuestion(query!)?.title).toBe(title))
