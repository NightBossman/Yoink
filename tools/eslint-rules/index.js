// Wtyczka ESLinta z regułami projektowymi Yoinka, których nie da się złożyć z reguł wbudowanych (D-0041, TE-13).
import commentLimits from './commentLimits.js';
import noHardcodedText from './noHardcodedText.js';

export default {
  meta: { name: 'eslint-plugin-yoink' },
  rules: {
    'comment-limits': commentLimits,
    'no-hardcoded-text': noHardcodedText,
  },
};
