// Home, Applications ar Settings: tin page-er title bar-i ekhan theke ashe. Eta panel-er
// vitore shobar upore boshe, nicher hairline ta porer ongsho nijei dey (border-t).
// Panel ta @container hote hobe: boro jaygay title 44px uchu (Applications-er search box-er
// soman), tai page bodlale title upor niche lafay na.

// Details page-er title boro, tai class ta alada
export const pageTitleClass =
  "text-[28px] leading-9 font-semibold tracking-tight text-white sm:text-[32px] sm:leading-10";

const barClass = "flex shrink-0 flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-6";

// children: title-er dan pasher jinish, jemon Applications-er search
export function PageHeader({
  title,
  children,
}: {
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className={barClass}>
      <h1 className="mr-auto min-w-0 text-[22px] leading-9 font-semibold tracking-tight wrap-break-word text-white @2xl:leading-11">
        {title}
      </h1>
      {children}
    </header>
  );
}

// loading.tsx gulor jonno, PageHeader-er soman height. animate-pulse ta loading page nijei dey
export function PageHeaderSkeleton({ children }: { children?: React.ReactNode }) {
  return (
    <div className={barClass}>
      <div className="mr-auto flex h-9 items-center @2xl:h-11">
        <div className="h-5 w-40 rounded-full bg-white/8" />
      </div>
      {children}
    </div>
  );
}
