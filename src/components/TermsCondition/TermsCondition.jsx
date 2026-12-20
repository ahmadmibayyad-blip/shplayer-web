import React from 'react';
import ContentPage from '../ui/ContentPage.jsx';
import { useLang } from '../../hooks/useLang';

export default function TermsCondition() {
  const { t } = useLang();
  return <ContentPage page="Terms_Conditions" title={t('TermsConditions')} icon="icon-[mdi--file-document-outline]" />;
}
