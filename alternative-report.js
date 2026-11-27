/* One report renderer: HTML, preview and print always use the same model. */
window.AlternativeReport={report:(profile,a,start,end,note,options={})=>window.HealthReport.report(profile,a,start,end,note,window.GLKOAITestLanguage?.currentLang==='en',options)};
