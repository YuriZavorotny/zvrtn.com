import { Composition } from "remotion";
import { CaseClip, Cover, COVER_SECONDS, FPS } from "./Cover";
import { AbsoluteFill } from "remotion";
import { Mobile } from "./ui/Mobile";
import { MobileClip, MobileScreen } from "./MobileClip";
import { PhoneSplash } from "./PhoneSplash";
import { fontCss } from "./theme";
import { StageStill } from "./Stages";
import { Still } from "remotion";
import { DeskCover, DT } from "./sd2/desktop";
import { CoverUnfold, CU, DealUnfold, DU, RefUnfold, RU, NotesUnfold, NU, PayUnfold, PU } from "./sd2/unfold";
import { COVER_END, Cover2, DealChapter, Escrow, ReferralChapter, NotesChapter, MarketStill, PaymentsStill, FLOW, ESC_END, REF_END, NT_END, FPS2 } from "./sd2/scenes";
import { WebkaClip, WEBKA } from "./webka/Clip";
import { SdAccount, SdCover, SdDeal, SdReferral, SdStill, DURS, SD_FPS } from "./sd/clips";

const PhoneStill: React.FC = () => (
  <AbsoluteFill>
    <style>{fontCss}</style>
    <div style={{ transformOrigin: "0 0", scale: "2" }}>
      <Mobile open={0} height={730} scroll={0} />
    </div>
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="ProfiCover" component={Cover} durationInFrames={Math.round(COVER_SECONDS * FPS)} fps={FPS} width={1440} height={900} />
      <Composition id="ProfiMatch" component={CaseClip} defaultProps={{ intro: true }} durationInFrames={Math.round(4.2 * FPS)} fps={FPS} width={2000} height={1196} />
      <Composition id="ProfiRepick" component={CaseClip} defaultProps={{ intro: false }} durationInFrames={Math.round(14.6 * FPS)} fps={FPS} width={2000} height={1196} />
      <Composition id="ProfiMobile" component={MobileClip} durationInFrames={Math.round(8.4 * FPS)} fps={FPS} width={2000} height={1196} />
      <Composition id="ProfiMatchM" component={MobileScreen} durationInFrames={Math.round(8.6 * 60)} fps={60} width={720} height={1590} />
      <Composition id="PhoneSplash" component={PhoneSplash} durationInFrames={40} fps={25} width={412} height={730} />
      <Still id="S0d" component={StageStill} width={1366} height={800} defaultProps={{ stage: 0, kind: "d" as const }} />
      <Still id="S0m" component={StageStill} width={393} height={852} defaultProps={{ stage: 0, kind: "m" as const }} />
      <Still id="S1d" component={StageStill} width={1366} height={800} defaultProps={{ stage: 1, kind: "d" as const }} />
      <Still id="S1m" component={StageStill} width={393} height={852} defaultProps={{ stage: 1, kind: "m" as const }} />
      <Still id="S2d" component={StageStill} width={1366} height={800} defaultProps={{ stage: 2, kind: "d" as const }} />
      <Still id="S2m" component={StageStill} width={393} height={852} defaultProps={{ stage: 2, kind: "m" as const }} />
      <Still id="S3d" component={StageStill} width={1366} height={800} defaultProps={{ stage: 3, kind: "d" as const }} />
      <Still id="S3m" component={StageStill} width={393} height={852} defaultProps={{ stage: 3, kind: "m" as const }} />
      <Still id="S4d" component={StageStill} width={1366} height={800} defaultProps={{ stage: 4, kind: "d" as const }} />
      <Still id="S4m" component={StageStill} width={393} height={852} defaultProps={{ stage: 4, kind: "m" as const }} />
      <Composition id="Sd2Cover" component={Cover2} durationInFrames={Math.round(COVER_END * FPS2)} fps={FPS2} width={1440} height={900} />
      <Composition id="Sd2Desk" component={DeskCover} durationInFrames={Math.round(DT.end * FPS2)} fps={FPS2} width={1440} height={900} />
      <Composition id="SdUCover" component={CoverUnfold} durationInFrames={Math.round(CU.end * FPS2)} fps={FPS2} width={1440} height={900} />
      <Composition id="SdUDeal" component={DealUnfold} durationInFrames={Math.round(DU.end * FPS2)} fps={FPS2} width={2000} height={1196} />
      <Composition id="SdURef" component={RefUnfold} durationInFrames={Math.round(RU.end * FPS2)} fps={FPS2} width={2000} height={1196} />
      <Composition id="SdUNotes" component={NotesUnfold} durationInFrames={Math.round(NU.end * FPS2)} fps={FPS2} width={2000} height={1196} />
      <Composition id="SdUPay" component={PayUnfold} durationInFrames={Math.round(PU.end * FPS2)} fps={FPS2} width={2000} height={1196} />
      <Composition id="Sd2Deal" component={DealChapter} durationInFrames={Math.round(FLOW.end * FPS2)} fps={FPS2} width={2000} height={1196} />
      <Composition id="Sd2Escrow" component={Escrow} durationInFrames={Math.round(ESC_END * FPS2)} fps={FPS2} width={2000} height={1196} />
      <Composition id="Sd2Referral" component={ReferralChapter} durationInFrames={Math.round(REF_END * FPS2)} fps={FPS2} width={2000} height={1196} />
      <Composition id="Sd2Notes" component={NotesChapter} durationInFrames={Math.round(NT_END * FPS2)} fps={FPS2} width={2000} height={1196} />
      <Still id="Sd2Market" component={MarketStill} width={2000} height={1196} />
      <Still id="Sd2Payments" component={PaymentsStill} width={2000} height={1196} />
      <Composition id="SdCover" component={SdCover} durationInFrames={Math.round(DURS.deal * SD_FPS)} fps={SD_FPS} width={1440} height={900} />
      <Composition id="SdDeal" component={SdDeal} durationInFrames={Math.round(DURS.deal * SD_FPS)} fps={SD_FPS} width={2000} height={1196} />
      <Composition id="SdReferral" component={SdReferral} durationInFrames={Math.round(DURS.ref * SD_FPS)} fps={SD_FPS} width={2000} height={1196} />
      <Composition id="SdAccount" component={SdAccount} durationInFrames={Math.round(DURS.acc * SD_FPS)} fps={SD_FPS} width={2000} height={1196} />
      {["confirm", "status0", "status3", "sent", "ref1", "ref2", "pay0", "pay1", "notif"].map((w) => (
        <Still key={w} id={`sd-${w}`} component={SdStill} width={750} height={2400} defaultProps={{ which: w }} />
      ))}
      {Object.entries(WEBKA).map(([id, d]) => (
        <Composition key={id} id={id} component={WebkaClip} defaultProps={{ def: d }} durationInFrames={Math.round(d.dur * 60)} fps={60} width={2000} height={1196} />
      ))}
      <Composition id="PhoneStill" component={PhoneStill} durationInFrames={1} fps={FPS} width={824} height={1460} />
    </>
  );
};
