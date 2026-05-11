import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ChevronRight } from 'lucide-react';
import './styles.css';

const maxResumeSize = 10 * 1024 * 1024;

const initialForm = {
  school: '',
  faculty: '',
  graduationYear: '',
  name: '',
  email: '',
  inquiryType: '',
  resume: null,
  message: '',
  meeting: false,
  consent: false,
};

const fields = [
  { key: 'school', label: '学校名', required: true, type: 'text' },
  { key: 'faculty', label: '学部名', required: true, type: 'text' },
  {
    key: 'graduationYear',
    label: '卒業予定年度',
    required: true,
    type: 'radio',
    options: ['27卒', '28卒', '既卒'],
  },
  { key: 'name', label: 'お名前', required: true, type: 'text' },
  { key: 'email', label: 'メールアドレス', required: true, type: 'email' },
  {
    key: 'inquiryType',
    label: 'お問い合わせ項目',
    required: true,
    type: 'radio',
    options: ['会社説明会について', 'エントリーについて', 'その他'],
  },
  { key: 'resume', label: '履歴書添付', required: true, type: 'file', hint: '※10MBまで' },
  {
    key: 'message',
    label: '質問・お問い合わせなど',
    required: true,
    type: 'textarea',
  },
  {
    key: 'meeting',
    label: '打ち合わせ形式',
    required: false,
    type: 'checkbox',
    text: 'ウェブ会議を希望する',
    hint: '※ウェブ会議をご希望の場合はチェックしてください。',
  },
  {
    key: 'consent',
    label: '同意確認',
    required: true,
    type: 'checkbox',
    text: '同意する',
    hint: '当社の個人情報の取扱いに関して同意頂ける場合は「同意する」にチェックを付けてください。',
  },
];

function App() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);

  const confirmRows = useMemo(
    () =>
      fields.map((field) => ({
        ...field,
        value: formatConfirmValue(field, form[field.key]),
      })),
    [form],
  );

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const goConfirm = (event) => {
    event.preventDefault();
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const complete = () => {
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="page">
      <div className="contact-shell">
        <h1>お問い合わせフォーム</h1>
        <StepNav step={step} />

        {step === 1 && <InputStep form={form} updateField={updateField} onSubmit={goConfirm} />}
        {step === 2 && <ConfirmStep rows={confirmRows} onBack={() => setStep(1)} onComplete={complete} />}
        {step === 3 && <CompleteStep />}
      </div>
    </main>
  );
}

function formatConfirmValue(field, value) {
  if (field.type === 'checkbox') {
    return value ? field.text : '希望しない';
  }

  if (field.type === 'file') {
    return value?.name || '未入力';
  }

  return value || '未入力';
}

function StepNav({ step }) {
  const labels = ['入力', '確認', '完了'];

  return (
    <ol className="step-nav" aria-label="お問い合わせステップ">
      {labels.map((label, index) => {
        const number = index + 1;
        return (
          <li key={label} className={number === step ? 'active' : ''}>
            <span>{number}</span>
            <strong>{label}</strong>
          </li>
        );
      })}
    </ol>
  );
}

function InputStep({ form, updateField, onSubmit }) {
  return (
    <form className="contact-form" onSubmit={onSubmit}>
      {fields.map((field) => (
        <FormRow key={field.key} field={field} value={form[field.key]} onChange={updateField} />
      ))}
      <div className="button-area">
        <button className="primary-button" type="submit">
          <span>確認ボタン</span>
          <ChevronRight aria-hidden="true" size={26} strokeWidth={3} />
        </button>
      </div>
    </form>
  );
}

function FormRow({ field, value, onChange }) {
  const inputName = field.type === 'radio' ? field.key : undefined;

  return (
    <div className={`form-row ${field.type === 'textarea' ? 'textarea-row' : ''}`}>
      <div className="row-heading">
        <label htmlFor={field.key}>{field.label}</label>
        <span className={field.required ? 'badge required' : 'badge optional'}>{field.required ? '必須' : '任意'}</span>
      </div>
      <div className="field-control">
        {field.type === 'textarea' && (
          <textarea
            id={field.key}
            value={value}
            rows={5}
            required={field.required}
            onChange={(event) => onChange(field.key, event.target.value)}
          />
        )}
        {field.type === 'radio' &&
          field.options.map((option, index) => (
            <label className="check-label" htmlFor={`${field.key}-${option}`} key={option}>
              <input
                id={`${field.key}-${option}`}
                name={inputName}
                type="radio"
                value={option}
                checked={value === option}
                required={field.required && index === 0}
                onChange={(event) => onChange(field.key, event.target.value)}
              />
              <span>{option}</span>
            </label>
          ))}
        {field.type === 'file' && (
          <input
            id={field.key}
            type="file"
            required={field.required}
            onChange={(event) => {
              const file = event.target.files?.[0] || null;

              if (file && file.size > maxResumeSize) {
                event.target.value = '';
                onChange(field.key, null);
                window.alert('履歴書は10MBまでのファイルを選択してください。');
                return;
              }

              onChange(field.key, file);
            }}
          />
        )}
        {field.type === 'checkbox' && (
          <label className="check-label" htmlFor={field.key}>
            <input
              id={field.key}
              type="checkbox"
              checked={value}
              required={field.required}
              onChange={(event) => onChange(field.key, event.target.checked)}
            />
            <span>{field.text}</span>
          </label>
        )}
        {['text', 'email'].includes(field.type) && (
          <input
            id={field.key}
            type={field.type === 'email' ? 'text' : field.type}
            inputMode={field.type === 'email' ? 'email' : undefined}
            value={value}
            required={field.required}
            onChange={(event) => onChange(field.key, event.target.value)}
          />
        )}
        {field.key === 'consent' && (
  <p className="hint consent-hint">
    当社の
    <a className="privacy-link" href="/privacypolicy/">
      個人情報の取扱いに関して
    </a>
    同意頂ける場合は「同意する」にチェックを付けてください。
  </p>
)}





        {field.hint && field.key !== 'consent' && <p className="hint">{field.hint}</p>}
      </div>
    </div>
  );
}

function ConfirmStep({ rows, onBack, onComplete }) {
  return (
    <section className="confirm-panel" aria-label="入力内容の確認">
      <div className="confirm-list">
        {rows.map((row) => (
          <div className="confirm-row" key={row.key}>
            <div className="row-heading">
              <span>{row.label}</span>
              <span className={row.required ? 'badge required' : 'badge optional'}>{row.required ? '必須' : '任意'}</span>
            </div>
            <p>{row.value}</p>
          </div>
        ))}
      </div>
      <div className="confirm-actions">
        <button className="secondary-button" type="button" onClick={onBack}>
          戻る
        </button>
        <button className="primary-button" type="button" onClick={onComplete}>
          <span>完了</span>
          <ChevronRight aria-hidden="true" size={26} strokeWidth={3} />
        </button>
      </div>
    </section>
  );
}

function CompleteStep() {
  return (
    <section className="complete-panel">
      <h2>送信完了</h2>
      <p>
        お問い合わせありがとうございました。
        <br />
        内容を確認のうえ、担当者よりご連絡いたします。
      </p>
    </section>
  );
}

createRoot(document.getElementById('root')).render(<App />);
