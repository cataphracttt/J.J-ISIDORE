function parse(h){
  if(h==="c-menu"||h==="c-menu-jane"||h==="c-menu-isi")return{v:"c",k:h};
  if(h==="c-about")return{v:"about",k:h};
  /* Interlocked: the still photograph (also #c-interlocked-photos), or the ring itself (#c-interlocked-preview) */
  const mil=/^c-interlocked(-photos|-preview)?$/.exec(h);if(mil)return{v:"il",k:h,ph:mil[1]!=="-preview"};
  if(h==="c-collection")return{v:"col",k:h};
  if(/^c-jane(-photos)?$/.test(h))return{v:"jane",k:h};
  const mi=/^c-isidore(-2)?$/.exec(h);if(mi)return{v:"iso",k:h,n:mi[1]?7:6}; /* the still life collection: 6 Ring 1 (tea time), 7 Ring 2 (fruits) */
  const m=/^c-ring(?:-([1-5]))?(-photos)?$/.exec(h);if(m)return{v:"cr",k:h,n:+(m[1]||1),ph:!!m[2]};
  if(h==="c"||h==="blank")return{v:h,k:h};return{v:"c",k:"c"}}
