
    (function () {
      "use strict";

      /* --------------------------------------------------------
         1. 2026 대한민국 노동법 기준 상수 & 공식 기관 데이터
         -------------------------------------------------------- */
      const MIN_WAGE_2026 = 10320; // 2026년 고용노동부 고시 최저시급 (원)
      const MIN_WAGE_MONTHLY_209 = 2156880; // 월 209시간 환산액
      const WEEKS_PER_MONTH = 4.345; // 365 / 12 / 7 ≈ 4.345

      const AGENCIES = [
        {
          name: "고용노동부 고객상담센터",
          tel: "국번없이 1350",
          desc: "임금체불, 근로계약서, 최저임금, 주휴수당 등 노동법 전반에 대해 무료 전화 상담을 받을 수 있어요.",
          url: "https://1350.moel.go.kr"
        },
        {
          name: "고용노동부 민원마당",
          tel: "온라인 진정·신고",
          desc: "임금체불이나 근로계약서 미교부 등 권리 침해가 해결되지 않을 때 온라인으로 진정(신고)을 접수할 수 있어요.",
          url: "https://minwon.moel.go.kr"
        },
        {
          name: "청소년·청년근로권익센터",
          tel: "1644-3119",
          desc: "아르바이트생 및 청년 근로자를 위한 맞춤형 무료 노동상담과 공인노무사 권리구제 지원을 제공해요.",
          url: "http://youthlabor.co.kr"
        },
        {
          name: "대한법률구조공단",
          tel: "국번없이 132",
          desc: "임금체불 등으로 민사소송이나 법률적 도움이 필요할 때 무료 법률 상담 및 지원을 받을 수 있어요.",
          url: "https://www.klac.or.kr"
        },
        {
          name: "서울노동권익센터",
          tel: "1661-2020",
          desc: "서울 지역 청년·아르바이트생의 노동법 상담과 취약계층 권리구제를 지원해요. (지역별 노동권익센터 이용 가능)",
          url: "https://labors.or.kr"
        }
      ];

      const QUIZ_QUESTIONS = [
        {
          q: "상시근로자가 5명 미만인 작은 카페나 편의점 알바생은 근로계약서를 안 써도 괜찮다?",
          options: ["O (5인 미만은 안 써도 된다)", "X (사업장 규모와 상관없이 꼭 써야 한다)"],
          answer: 1,
          explain: "정답은 X예요! 근로기준법 제17조에 따라 5인 미만 사업장을 포함한 모든 사업장은 근로계약서를 서면으로 작성하고 근로자에게 1부 교부해야 해요."
        },
        {
          q: "2026년 대한민국 법정 최저시급은 얼마일까요?",
          options: ["10,030원", "10,320원", "10,500원"],
          answer: 1,
          explain: "정답은 10,320원이에요! 고용노동부가 고시한 2026년 최저임금은 시급 10,320원(주 40시간·월 209시간 기준 2,156,880원)이에요."
        },
        {
          q: "하루 5시간 일하는 알바생도 일하는 도중에 휴게시간을 보장받아야 할까요?",
          options: ["예, 최소 30분 이상 쉬어야 해요", "아니오, 8시간 일해야 쉴 수 있어요"],
          answer: 0,
          explain: "정답은 '예'예요! 근로기준법 제54조는 근로시간이 4시간 이상이면 30분 이상, 8시간 이상이면 1시간 이상의 휴게시간을 근로시간 도중에 주도록 정하고 있어요."
        },
        {
          q: "1주 소정근로시간이 15시간 이상인 알바생이 약속한 출근일에 모두 출근했다면, 어떤 수당을 추가로 받을 수 있을까요?",
          options: ["연차수당", "주휴수당", "퇴직금"],
          answer: 1,
          explain: "정답은 '주휴수당'이에요! 주 15시간 이상 일하기로 정하고 소정근로일을 개근하면 유급 주휴일 수당(주휴수당)이 발생해요. (5인 미만 사업장도 적용!)"
        },
        {
          q: "휴게시간이지만 손님이 오면 바로 응대해야 하고 자리를 비울 수 없다면, 이 시간은 법적으로 무엇에 해당할까요?",
          options: ["무급 휴게시간", "임금을 받아야 하는 대기시간(근로시간)"],
          answer: 1,
          explain: "정답은 '근로시간'이에요! 휴게시간은 근로자가 사용자의 지휘·감독에서 벗어나 자유롭게 사용할 수 있어야 하므로, 사실상 대기해야 한다면 임금을 지급해야 하는 근로시간으로 보아요."
        }
      ];

      /* --------------------------------------------------------
         2. 상태 관리 (State)
         -------------------------------------------------------- */
      function createInitialState() {
        return {
          empType: null,
          workPeriod: null,
          companySize: null,
          weeklyHours: 15,
          dailyHours: 5,
          hourlyWageRaw: "",
          hourlyWage: null,
          contractStatus: null,
          breakMinutesRaw: "",
          breakMinutes: null,
          breakFree: null,
          payRegular: null,
          payFull: null,
          payStub: null,
          payWeekly: null,
          payOvertime: null,
          payNight: null,
          payHoliday: null
        };
      }

      let state = createInitialState();

      // 결과 화면 내 추가 미지급금 계산기 입력값 유지용
      let extraCalcInputs = {
        weeksWorked: 4,
        overtimeHours: 0,
        nightHours: 0,
        holidayHours: 0,
        basePaidMode: "missing_addon", // 'missing_addon' (0.5배 가산분만 못 받음) | 'missing_all' (1.5배 전체 못 받음)
        tenureMonths: 12
      };

      /* --------------------------------------------------------
         3. DOM 헬퍼 & 공통 UI 유틸
         -------------------------------------------------------- */
      const $ = (sel, root = document) => root.querySelector(sel);
      const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

      const views = {
        intro: $("#view-intro"),
        form: $("#view-form"),
        result: $("#view-result")
      };

      let toastTimer = null;
      function showToast(msg) {
        const toast = $("#toast");
        toast.textContent = msg;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toast.classList.remove("show");
        }, 3000);
      }

      function switchView(name) {
        Object.keys(views).forEach((k) => {
          views[k].classList.toggle("active", k === name);
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      function formatNumber(n) {
        return Math.round(n).toLocaleString("ko-KR");
      }

      function formatHours(h) {
        const whole = Math.floor(h);
        const half = Math.abs(h - whole - 0.5) < 0.01;
        return half ? `${whole}시간 30분` : `${whole}시간`;
      }

      function getRequiredBreakMinutes(dailyHours) {
        if (dailyHours >= 8) return 60;
        if (dailyHours >= 4) return 30;
        return 0;
      }

      function escapeHtml(str) {
        return String(str)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      /* --------------------------------------------------------
         4. 입력 화면 인터랙션 바인딩
         -------------------------------------------------------- */
      function updateSlidersUI() {
        const wSlider = $("#input-weekly-hours");
        const dSlider = $("#input-daily-hours");
        wSlider.value = state.weeklyHours;
        dSlider.value = state.dailyHours;

        $("#weekly-hours-display").textContent = formatHours(state.weeklyHours);
        $("#weekly-hours-badge").textContent =
          state.weeklyHours >= 15
            ? "주휴수당 검토 대상 (주 15시간 이상)"
            : "초단시간 근로 (주 15시간 미만 · 법정 주휴수당 제외)";

        $("#daily-hours-display").textContent = formatHours(state.dailyHours);
        const reqBreak = getRequiredBreakMinutes(state.dailyHours);
        $("#daily-hours-badge").textContent =
          reqBreak > 0
            ? `법정 최소 휴게시간: ${reqBreak}분 이상`
            : "4시간 미만 근무 (법정 의무 휴게시간 없음)";
      }

      function updateLiveWageCompare() {
        const box = $("#wage-live-compare");
        if (!state.hourlyWage || state.hourlyWage <= 0) {
          box.className = "live-compare-box";
          box.innerHTML = "<span>시급을 입력하면 2026년 최저임금(10,320원)과 비교해 드려요.</span>";
          return;
        }
        const diff = state.hourlyWage - MIN_WAGE_2026;
        if (diff < 0) {
          box.className = "live-compare-box danger";
          box.innerHTML = `<span>2026 최저시급(10,320원)보다 <strong>${formatNumber(Math.abs(diff))}원 적어요</strong></span><span>미달 주의</span>`;
        } else if (diff === 0) {
          box.className = "live-compare-box good";
          box.innerHTML = `<span>2026 법정 최저시급(10,320원)에 <strong>딱 맞아요</strong></span><span>기준 충족</span>`;
        } else {
          box.className = "live-compare-box good";
          box.innerHTML = `<span>2026 최저시급보다 <strong>+${formatNumber(diff)}원 높아요</strong></span><span>기준 충족</span>`;
        }
      }

      function updateProgressIndicator() {
        const checks = [
          Boolean(state.empType),
          Boolean(state.workPeriod),
          Boolean(state.companySize),
          true, // 주 소정근로시간 슬라이더
          true, // 하루 근무시간 슬라이더
          Boolean(state.hourlyWage && state.hourlyWage > 0),
          Boolean(state.contractStatus),
          state.breakMinutes !== null && Boolean(state.breakFree),
          Boolean(
            state.payRegular &&
            state.payFull &&
            state.payStub &&
            state.payWeekly &&
            state.payOvertime &&
            state.payNight &&
            state.payHoliday
          )
        ];
        const done = checks.filter(Boolean).length;
        $("#form-progress-pill").textContent = `${done} / 9 완료`;
      }

      function syncFormDOMFromState() {
        $$(".choice-btn").forEach((btn) => {
          const field = btn.dataset.field;
          const val = btn.dataset.value;
          btn.classList.toggle("selected", state[field] === val);
        });

        $$(".pill-btn").forEach((btn) => {
          const sub = btn.dataset.sub;
          const val = btn.dataset.value;
          btn.classList.toggle("selected", state[sub] === val);
        });

        $("#input-wage").value = state.hourlyWageRaw;
        $("#input-break-minutes").value = state.breakMinutesRaw;

        updateSlidersUI();
        updateLiveWageCompare();
        updateProgressIndicator();

        $$(".form-card").forEach((c) => c.classList.remove("has-error"));
        $$(".allowance-item").forEach((a) => a.classList.remove("missing-sub"));
      }

      function bindFormEvents() {
        // 선택형 버튼 (1, 2, 3, 7, 8-자유사용)
        $$(".choice-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const field = btn.dataset.field;
            const val = btn.dataset.value;
            state[field] = val;
            $$(`.choice-btn[data-field="${field}"]`).forEach((b) => {
              b.classList.toggle("selected", b.dataset.value === val);
            });
            const card = btn.closest(".form-card");
            if (card) {
              if (field === "breakFree") {
                if (state.breakMinutes !== null && state.breakFree) {
                  card.classList.remove("has-error");
                }
              } else {
                card.classList.remove("has-error");
              }
            }
            updateProgressIndicator();
          });
        });

        // 수당 7문항 알약 버튼
        $$(".pill-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const sub = btn.dataset.sub;
            const val = btn.dataset.value;
            state[sub] = val;
            $$(`.pill-btn[data-sub="${sub}"]`).forEach((b) => {
              b.classList.toggle("selected", b.dataset.value === val);
            });
            const item = btn.closest(".allowance-item");
            if (item) item.classList.remove("missing-sub");
            if (
              state.payRegular &&
              state.payFull &&
              state.payStub &&
              state.payWeekly &&
              state.payOvertime &&
              state.payNight &&
              state.payHoliday
            ) {
              $("#card-allowances").classList.remove("has-error");
            }
            updateProgressIndicator();
          });
        });

        // 용어 설명 토글
        $$(".tip-toggle").forEach((btn) => {
          btn.addEventListener("click", () => {
            const target = document.getElementById(btn.dataset.tip);
            if (target) target.classList.toggle("open");
          });
        });

        // 주 소정근로시간 슬라이더 & +/- 버튼
        const wSlider = $("#input-weekly-hours");
        wSlider.addEventListener("input", () => {
          state.weeklyHours = parseFloat(wSlider.value);
          updateSlidersUI();
        });
        $("#btn-weekly-minus").addEventListener("click", () => {
          state.weeklyHours = Math.max(1, state.weeklyHours - 0.5);
          updateSlidersUI();
        });
        $("#btn-weekly-plus").addEventListener("click", () => {
          state.weeklyHours = Math.min(40, state.weeklyHours + 0.5);
          updateSlidersUI();
        });

        // 하루 실제 근무시간 슬라이더 & +/- 버튼
        const dSlider = $("#input-daily-hours");
        dSlider.addEventListener("input", () => {
          state.dailyHours = parseFloat(dSlider.value);
          updateSlidersUI();
        });
        $("#btn-daily-minus").addEventListener("click", () => {
          state.dailyHours = Math.max(1, state.dailyHours - 0.5);
          updateSlidersUI();
        });
        $("#btn-daily-plus").addEventListener("click", () => {
          state.dailyHours = Math.min(12, state.dailyHours + 0.5);
          updateSlidersUI();
        });

        // 시급 입력 (천 단위 쉼표 자동 포맷)
        const wageInput = $("#input-wage");
        wageInput.addEventListener("input", () => {
          const digits = wageInput.value.replace(/[^\d]/g, "");
          if (!digits) {
            state.hourlyWageRaw = "";
            state.hourlyWage = null;
            wageInput.value = "";
          } else {
            const num = Math.min(parseInt(digits, 10), 9999999);
            state.hourlyWage = num;
            state.hourlyWageRaw = num.toLocaleString("ko-KR");
            wageInput.value = state.hourlyWageRaw;
          }
          if (state.hourlyWage && state.hourlyWage > 0) {
            $("#card-hourly-wage").classList.remove("has-error");
          }
          updateLiveWageCompare();
          updateProgressIndicator();
        });

        $$(".quick-chip[data-wage]").forEach((chip) => {
          chip.addEventListener("click", () => {
            const num = parseInt(chip.dataset.wage, 10);
            state.hourlyWage = num;
            state.hourlyWageRaw = num.toLocaleString("ko-KR");
            wageInput.value = state.hourlyWageRaw;
            $("#card-hourly-wage").classList.remove("has-error");
            updateLiveWageCompare();
            updateProgressIndicator();
          });
        });

        // 휴게시간 (분) 입력
        const breakInput = $("#input-break-minutes");
        breakInput.addEventListener("input", () => {
          const digits = breakInput.value.replace(/[^\d]/g, "");
          if (digits === "") {
            state.breakMinutesRaw = "";
            state.breakMinutes = null;
            breakInput.value = "";
          } else {
            const num = Math.min(parseInt(digits, 10), 480);
            state.breakMinutes = num;
            state.breakMinutesRaw = String(num);
            breakInput.value = state.breakMinutesRaw;
          }
          if (state.breakMinutes !== null && state.breakFree) {
            $("#card-break").classList.remove("has-error");
          }
          updateProgressIndicator();
        });

        $$(".quick-chip[data-break]").forEach((chip) => {
          chip.addEventListener("click", () => {
            const num = parseInt(chip.dataset.break, 10);
            state.breakMinutes = num;
            state.breakMinutesRaw = String(num);
            breakInput.value = state.breakMinutesRaw;
            if (state.breakFree) {
              $("#card-break").classList.remove("has-error");
            }
            updateProgressIndicator();
          });
        });
      }

      /* --------------------------------------------------------
         5. 입력 검증 (누락 항목 상세 안내)
         -------------------------------------------------------- */
      function validateForm() {
        const missing = [];
        let firstErrorEl = null;

        function markCardError(selector, label) {
          const el = $(selector);
          el.classList.add("has-error");
          if (!firstErrorEl) firstErrorEl = el;
          missing.push(label);
        }

        $$(".form-card").forEach((c) => c.classList.remove("has-error"));
        $$(".allowance-item").forEach((a) => a.classList.remove("missing-sub"));

        if (!state.empType) markCardError("#card-emp-type", "1. 근로 형태");
        if (!state.workPeriod) markCardError("#card-work-period", "2. 근무 기간");
        if (!state.companySize) markCardError("#card-company-size", "3. 상시근로자 수");
        if (!state.hourlyWage || state.hourlyWage <= 0) {
          markCardError("#card-hourly-wage", "6. 현재 시급");
        }
        if (!state.contractStatus) {
          markCardError("#card-contract", "7. 근로계약서 여부");
        }

        if (state.breakMinutes === null || !state.breakFree) {
          const msgEl = $("#break-error-msg");
          if (state.breakMinutes === null && !state.breakFree) {
            msgEl.textContent = "제공받는 휴게시간(분)과 자유 사용 가능 여부를 모두 입력·선택해 주세요.";
          } else if (state.breakMinutes === null) {
            msgEl.textContent = "실제로 제공받는 휴게시간을 분 단위로 입력해 주세요. (없다면 0 입력)";
          } else {
            msgEl.textContent = "휴게시간 동안 자유롭게 사용할 수 있는지 선택해 주세요.";
          }
          markCardError("#card-break", "8. 휴게시간 보장 여부");
        }

        const subChecks = [
          { key: "payRegular", label: "① 정기 임금 지급" },
          { key: "payFull", label: "② 실제 근무시간 전액 지급" },
          { key: "payStub", label: "③ 급여명세서 교부" },
          { key: "payWeekly", label: "④ 주휴수당" },
          { key: "payOvertime", label: "⑤ 연장근로수당" },
          { key: "payNight", label: "⑥ 야간근로수당" },
          { key: "payHoliday", label: "⑦ 휴일근로수당" }
        ];
        const missingSubs = subChecks.filter((s) => !state[s.key]);
        if (missingSubs.length > 0) {
          missingSubs.forEach((s) => {
            const subEl = $(`.allowance-item[data-sub="${s.key}"]`);
            if (subEl) subEl.classList.add("missing-sub");
          });
          $("#allowance-error-msg").textContent =
            `선택하지 않은 항목이 있어요: ${missingSubs.map((s) => s.label).join(", ")}`;
          markCardError("#card-allowances", "9. 임금·수당 지급 여부");
        }

        if (missing.length > 0) {
          if (firstErrorEl) {
            firstErrorEl.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          showToast(`아직 입력하지 않은 항목이 있어요: ${missing.slice(0, 3).join(", ")}${missing.length > 3 ? " 외" : ""}`);
          return false;
        }
        return true;
      }

      /* --------------------------------------------------------
         6. 노동권 진단 엔진 (2026 대한민국 노동법 기준)
         -------------------------------------------------------- */
      const STATUS_META = {
        good: { key: "good", icon: "🟢", label: "양호", className: "good" },
        warn: { key: "warn", icon: "🟡", label: "확인 필요", className: "warn" },
        danger: { key: "danger", icon: "🔴", label: "주의", className: "danger" },
        na: { key: "na", icon: "⚪", label: "해당 없음", className: "na" }
      };

      function buildDiagnostics() {
        const items = [];
        const reqBreak = getRequiredBreakMinutes(state.dailyHours);
        const isSmallBiz = state.companySize === "5인 미만";
        const isLargeBiz = state.companySize === "5인 이상";
        const isUnknownBiz = state.companySize === "잘 모르겠어요";

        // 1) 최저임금 준수 여부
        {
          const wage = state.hourlyWage;
          const diff = wage - MIN_WAGE_2026;
          if (diff < 0) {
            items.push({
              id: "min_wage",
              title: "최저임금 준수 여부",
              status: "danger",
              summary: `현재 시급(${formatNumber(wage)}원)이 2026년 법정 최저임금보다 ${formatNumber(Math.abs(diff))}원 낮아요.`,
              userVal: `시급 ${formatNumber(wage)}원`,
              lawVal: `2026 최저임금 ${formatNumber(MIN_WAGE_2026)}원`,
              reason: `2026년 대한민국 법정 최저임금은 시간당 ${formatNumber(MIN_WAGE_2026)}원이에요. 입력하신 시급은 법정 기준에 시간당 ${formatNumber(Math.abs(diff))}원 부족해 최저임금 미달 가능성이 있어요.`,
              right: "업종이나 사업장 규모(5인 미만 포함), 알바·계약직·정규직 구분 없이 모든 근로자는 최소한 법정 최저임금 이상의 시급을 받을 권리가 있어요.",
              lawRef: "근거: 최저임금법 제6조, 고용노동부 고시 2026년 최저임금(시급 10,320원)",
              extraQuestion: "혹시 1년 이상 근로계약을 체결하고 수습기간(3개월 이내) 중이신가요? 단순노무업종이 아니라면 수습 3개월 내 최대 10% 감액(9,288원 이상) 예외가 있을 수 있으니 계약서를 확인해 보세요."
            });
          } else {
            items.push({
              id: "min_wage",
              title: "최저임금 준수 여부",
              status: "good",
              summary: `2026년 법정 최저임금(10,320원) 이상을 받고 계세요.`,
              userVal: `시급 ${formatNumber(wage)}원`,
              lawVal: `2026 최저임금 ${formatNumber(MIN_WAGE_2026)}원`,
              reason: `입력하신 시급(${formatNumber(wage)}원)이 2026년 최저시급(${formatNumber(MIN_WAGE_2026)}원)보다 ${diff === 0 ? "동일하게 충족" : formatNumber(diff) + "원 더 높아"} 최저임금 기준을 잘 지키고 있어요.`,
              right: "시급 외에도 식대·교통비 등이 시급에 쪼개져 포함되어 최저임금 미달로 착각하지 않도록 급여명세서의 기본 시급 항목을 함께 확인해 두면 좋아요.",
              lawRef: "근거: 최저임금법 제6조, 고용노동부 고시 2026년 최저임금(시급 10,320원)"
            });
          }
        }

        // 2) 근로계약서 작성 및 교부 여부
        {
          let status = "good";
          let summary = "";
          let reason = "";
          let extraQuestion = "";

          if (state.contractStatus === "작성하고 교부받았어요") {
            status = "good";
            summary = "근로계약서를 작성하고 사본까지 잘 받으셨네요.";
            reason = "근로조건이 적힌 계약서를 작성하고 본인 보관용으로 교부까지 완료되어 기본적인 법적 보호 장치를 잘 갖추고 있어요.";
          } else if (state.contractStatus === "작성했지만 교부받지 못했어요") {
            status = "danger";
            summary = "계약서를 작성했더라도 사본을 받지 못했다면 법 위반 소지가 있어요.";
            reason = "사장님이 근로계약서를 써두기만 하고 근로자에게 1부를 건네주지 않았다면 교부 의무를 다하지 않은 것이에요. 나중에 시급·근무시간 다툼이 생겼을 때 증거로 쓰기 어렵기 때문에 꼭 받아두어야 해요.";
            extraQuestion = "사진으로라도 찍어두신 내역이 있나요? 없다면 사장님께 '확인용으로 계약서 사본이나 사진 한 장만 받을 수 있을까요?'라고 요청해 보세요.";
          } else if (state.contractStatus === "작성하지 않았어요") {
            status = "danger";
            summary = "근로계약서 미작성은 사업장 규모와 무관하게 주의가 필요해요.";
            reason = "아르바이트나 단기 근무라도, 그리고 직원이 5명 미만인 작은 매장이라도 근로계약을 맺을 때 서면(또는 전자문서)으로 계약서를 작성·교부하는 것은 법적 의무예요.";
            extraQuestion = "지금이라도 근로계약서 작성을 요청하는 것이 좋아요. 만약 작성을 미룬다면 채용 공고 캡처, 근무 조건을 안내받은 카톡·문자 내역을 꼭 보관해 두세요.";
          } else {
            status = "warn";
            summary = "근로계약서를 작성·교부받았는지 추가 확인이 필요해요.";
            reason = "작성 및 교부 여부가 불확실해 권리 보장 여부를 단정하기 어려워요. 종이 서류뿐만 아니라 전자계약(알바천국·모두싸인·카카오톡 PDF 등)으로 받았는지도 포함돼요.";
            extraQuestion = "이메일, 카카오톡, 문자 메시지함에서 '근로계약서'를 검색해 보시거나, 매장에 사본 교부를 정중히 확인해 보세요.";
          }

          items.push({
            id: "contract",
            title: "근로계약서 작성 및 교부 여부",
            status,
            summary,
            userVal: state.contractStatus,
            lawVal: "서면 작성 및 1부 교부 필수",
            reason,
            right: "임금(시급·수당), 소정근로시간, 휴일, 연차휴가 등 핵심 근무조건이 담긴 근로계약서를 서면(또는 전자문서)으로 작성하고 직접 교부받을 권리가 있어요.",
            lawRef: "근거: 근로기준법 제17조 (5인 미만 포함 모든 사업장 적용)",
            extraQuestion
          });
        }

        // 3) 법정 휴게시간 보장 여부 (※ '해당사항 없음' 선택은 감점 요인이 되지 않도록 처리)
        {
          const bm = state.breakMinutes;
          const bf = state.breakFree;
          let status = "good";
          let summary = "";
          let reason = "";
          let extraQuestion = "";

          if (reqBreak === 0) {
            // 하루 4시간 미만 근무: 법정 의무 휴게시간 0분
            if (bm > 0 && bf === "아니오") {
              status = "warn";
              summary = "휴게시간이 부여되었지만 자유롭게 쉬지 못한다면 근로시간인지 확인이 필요해요.";
              reason = `하루 ${formatHours(state.dailyHours)} 근무라 법정 의무 휴게시간은 없지만, 부여된 ${bm}분 동안 손님 응대 등으로 대기해야 했다면 무급 휴게시간이 아니라 임금을 받아야 하는 대기시간(근로시간)에 해당할 수 있어요.`;
              extraQuestion = `실제로 ${bm}분 동안 급여에서 공제되고 있나요? 만약 급여를 안 주면서 쉬지도 못하게 한다면 확인이 필요해요.`;
            } else if (bm > 0 && bf === "예") {
              status = "good";
              summary = "의무 시간 미만 근무이지만 휴게시간을 자유롭게 보장받고 계세요.";
              reason = `하루 4시간 미만 근무는 법정 휴게시간 의무 대상이 아니지만, ${bm}분의 휴게시간을 자유롭게 이용할 수 있어 양호한 상태예요.`;
            } else {
              status = "na";
              summary = "하루 4시간 미만 근무로 법정 의무 휴게시간 적용 대상이 아니에요.";
              reason = `근로기준법상 휴게시간은 1일 근로시간이 4시간 이상일 때부터 의무가 발생해요. ('해당사항 없음' 선택에 따른 불이익은 전혀 없어요.)`;
            }
          } else {
            // 하루 4시간 이상 근무: reqBreak(30분 또는 60분) 이상 필수
            if (bm < reqBreak) {
              status = "danger";
              summary = `법정 최소 휴게시간(${reqBreak}분)보다 ${reqBreak - bm}분 적게 쉬고 있어요.`;
              reason = `휴게시간을 제외한 하루 실제 근무시간이 ${formatHours(state.dailyHours)}이므로, 근무 도중에 최소 ${reqBreak}분 이상의 휴게시간이 주어져야 해요. 현재 제공받는 시간(${bm}분)이 기준에 미달해 개선이 필요해요.`;
              extraQuestion = "혹시 바빠서 못 쉬고 계속 일하고 계신가요? 못 쉰 휴게시간만큼 실제로 일했다면 그 시간에 대한 시급도 지급되어야 해요.";
            } else if (bf === "아니오") {
              status = "danger";
              summary = "휴게시간 길이는 충족하지만 자유롭게 쉬지 못한다면 근로시간에 해당해요.";
              reason = `휴게시간이 ${bm}분으로 정해져 있더라도, 전화·손님 응대나 매장 지킴 때문에 자리를 비울 수 없고 지휘·감독 아래 있다면 법적으로 '휴게시간'이 아닌 '대기시간(근로시간)'이에요.`;
              extraQuestion = "쉬는 시간에 급여가 차감되면서도 매장 밖으로 나가거나 편히 쉴 수 없는 상황인지 구체적으로 기록해 두세요.";
            } else if (bf === "잘 모르겠어요" || bf === "해당사항 없음") {
              status = "warn";
              summary = `휴게시간(${bm}분) 동안 사장님 지시 없이 자유롭게 쉴 수 있는지 확인이 필요해요.`;
              reason = `제공받는 시간(${bm}분) 자체는 법정 기준(${reqBreak}분) 이상이지만, 실제로 눈치 보지 않고 자유롭게 이용할 수 있어야 온전한 휴게시간으로 인정돼요. ('해당사항 없음' 선택으로 인한 감점은 없으며, 자유 이용 여부 확인만 안내해 드려요.)`;
              extraQuestion = "쉬는 시간에 매장을 벗어나거나 개인 용무를 볼 수 있는지, 아니면 호출 시 바로 일해야 하는지 떠올려 보세요.";
            } else {
              status = "good";
              summary = `법정 기준(${reqBreak}분) 이상의 휴게시간을 자유롭게 보장받고 있어요.`;
              reason = `하루 ${formatHours(state.dailyHours)} 근무 기준 최소 ${reqBreak}분 이상의 휴게시간(${bm}분)을 근무 도중에 받고 있고, 자유롭게 이용할 수 있어 양호해요.`;
            }
          }

          items.push({
            id: "break_time",
            title: "법정 휴게시간 보장 여부",
            status,
            summary,
            userVal: `${bm}분 / 자유사용: ${bf}`,
            lawVal: reqBreak > 0 ? `${reqBreak}분 이상 · 자유 사용` : "4시간 미만 의무 없음",
            reason,
            right: "근로시간이 4시간인 경우 30분 이상, 8시간인 경우 1시간 이상의 휴게시간을 근무 도중에 보장받고, 그 시간 동안 사용자의 간섭 없이 자유롭게 쉴 권리가 있어요.",
            lawRef: "근거: 근로기준법 제54조 (5인 미만 포함 모든 사업장 적용)",
            extraQuestion
          });
        }

        // 4) 임금 지급 및 급여명세서 교부 여부
        {
          const r = state.payRegular;
          const f = state.payFull;
          const s = state.payStub;
          const issues = [];
          const unknowns = [];

          if (r === "아니오") issues.push("정해진 날짜에 임금이 제때 지급되지 않음");
          else if (r === "잘 모르겠어요") unknowns.push("임금 정기 지급 여부");

          if (f === "아니오") issues.push("실제 일한 시간에 대한 임금 일부 미지급");
          else if (f === "잘 모르겠어요") unknowns.push("근무시간 전액 지급 여부");

          if (s === "아니오") issues.push("급여명세서 미교부");
          else if (s === "잘 모르겠어요") unknowns.push("급여명세서 교부 여부");

          let status = "good";
          let summary = "";
          let reason = "";
          let extraQuestion = "";

          if (issues.length > 0) {
            status = "danger";
            summary = `${issues.join(", ")} 문제가 발견되었어요.`;
            reason = `다음 항목에서 권리 침해 가능성이 보여요: ${issues.join(" / ")}. 임금은 정해진 날짜에 일한 만큼 전액 받아야 하며, 급여명세서도 반드시 교부되어야 해요.`;
            extraQuestion = "일한 날짜·시간 메모(달력·출퇴근 앱·교통카드 내역)와 계좌 입금 내역을 대조해 보면 누락된 금액이나 명세서 미교부 사실을 쉽게 확인할 수 있어요.";
          } else if (unknowns.length > 0) {
            status = "warn";
            summary = `${unknowns.join(", ")}에 대한 추가 확인이 필요해요.`;
            reason = `답변 중 확인이 필요한 항목(${unknowns.join(", ")})이 있어요. 매달 정해진 월급날에 실제 일한 시간이 빠짐없이 계산되어 들어오는지, 급여명세서를 받아볼 수 있는지 확인해 보세요.`;
            extraQuestion = "사장님께 '이번 달 급여 계산 내역(급여명세서)을 카톡이나 종이로 받을 수 있을까요?'라고 요청해 보세요.";
          } else {
            status = "good";
            summary = "정기 지급, 전액 지급, 급여명세서 교부가 모두 잘 이루어지고 있어요.";
            reason = "매월 정해진 날에 실제 근무시간만큼 임금을 모두 받고 있으며, 급여 내역이 담긴 급여명세서도 정상적으로 받고 계시네요.";
          }

          items.push({
            id: "wage_stub",
            title: "임금 지급 및 급여명세서 교부 여부",
            status,
            summary,
            userVal: `정기:${r} · 전액:${f} · 명세서:${s}`,
            lawVal: "정기·전액 지급 & 명세서 교부",
            reason,
            right: "약속된 급여일에 실제 일한 시간만큼의 임금을 깎이지 않고 전액 받을 권리가 있으며, 임금 구성 항목과 계산 방법, 공제 내역이 적힌 임금명세서를 매번 교부받을 권리가 있어요.",
            lawRef: "근거: 근로기준법 제43조(임금 지급), 제48조 제2항(임금명세서 교부, 5인 미만 포함)",
            extraQuestion
          });
        }

        // 5) 주휴수당 지급 여부
        {
          const eligible = state.weeklyHours >= 15;
          const pw = state.payWeekly;
          let status = "na";
          let summary = "";
          let reason = "";
          let extraQuestion = "";

          if (!eligible) {
            status = "na";
            summary = "주 소정근로시간이 15시간 미만이라 법정 주휴수당 대상이 아니에요.";
            reason = `현재 일주일 소정근로시간이 ${formatHours(state.weeklyHours)}으로 주 15시간 미만이어서, 법정 주휴수당 의무 적용 대상(주 15시간 이상)에 해당하지 않아요.`;
            extraQuestion = "다만 계약된 시간 외에 대타·추가 근무로 특정 주가 아니라 평소 실근로시간 자체가 계속 15시간 이상이라면 주휴수당 대상이 될 수 있어요.";
          } else {
            if (pw === "예") {
              status = "good";
              summary = "주 15시간 이상 근무 조건에서 주휴수당을 지급받고 계시네요.";
              reason = `주 ${formatHours(state.weeklyHours)} 근무로 주휴수당 요건에 해당하며, 현재 주휴수당을 정상적으로 지급받고 있어요.`;
            } else if (pw === "아니오") {
              status = "danger";
              summary = "주 15시간 이상 근무 중인데 주휴수당을 못 받고 있을 가능성이 높아요.";
              reason = `1주 소정근로시간이 ${formatHours(state.weeklyHours)}(15시간 이상)이고 약속한 근무일에 결근 없이 출근했다면, 5인 미만 사업장이라도 반드시 주휴수당을 지급해야 해요.`;
              extraQuestion = "혹시 일주일 중 지각·조퇴가 아닌 '결근'한 날이 있었나요? 개근한 주에 대해서는 주휴수당이 발생하며, 아래 계산기에서 예상 금액을 바로 확인해 보세요.";
            } else {
              status = "warn";
              summary = "주휴수당이 시급이나 월급에 포함되어 지급되는지 확인이 필요해요.";
              reason = `주 15시간 이상 근무 중이므로 개근 시 주휴수당 대상이 돼요. 일부 사업장은 '주휴수당 포함 시급'이라고 설명하면서 실제로는 최저임금만 주거나 주휴수당을 누락하는 경우가 있어 확인이 필요해요.`;
              extraQuestion = "급여명세서나 근로계약서에서 '주휴수당' 항목이 별도로 적혀 있는지, 아니면 시급 × 실근로시간만 입금되었는지 확인해 보세요.";
            }
          }

          items.push({
            id: "weekly_holiday",
            title: "주휴수당 지급 여부",
            status,
            summary,
            userVal: `주 ${formatHours(state.weeklyHours)} / 수령: ${pw}`,
            lawVal: eligible ? "주 15시간↑ 개근 시 지급" : "주 15시간 미만 제외",
            reason,
            right: "1주 소정근로시간이 15시간 이상이고 1주일 동안 약속된 근무일을 모두 출근(개근)하면, 하루 쉴 수 있는 유급휴일 수당(주휴수당)을 받을 권리가 있어요.",
            lawRef: "근거: 근로기준법 제55조 제1항, 동법 시행령 제30조 (5인 미만 포함 모든 사업장 적용)",
            extraQuestion
          });
        }

        // 6) 연장·야간·휴일근로수당 지급 여부
        {
          const po = state.payOvertime;
          const pn = state.payNight;
          const ph = state.payHoliday;
          const entries = [
            { name: "연장근로수당", val: po },
            { name: "야간근로수당", val: pn },
            { name: "휴일근로수당", val: ph }
          ];
          const applicable = entries.filter((e) => e.val !== "해당사항 없음");
          const noList = applicable.filter((e) => e.val === "아니오").map((e) => e.name);
          const unknownList = applicable.filter((e) => e.val === "잘 모르겠어요").map((e) => e.name);
          const over8Hours = state.dailyHours > 8;

          let status = "na";
          let summary = "";
          let reason = "";
          let extraQuestion = "";

          if (applicable.length === 0 && !over8Hours) {
            status = "na";
            summary = "연장·야간·휴일근로 해당사항이 없어요.";
            reason = "연장·야간·휴일 근로를 모두 하지 않으시는 것으로 선택해 현재 가산수당 적용 대상이 아니에요.";
          } else if (applicable.length === 0 && over8Hours) {
            status = "warn";
            summary = "하루 8시간을 초과해 근무 중이므로 연장근로에 해당하는지 확인이 필요해요.";
            reason = `하루 실제 근무시간이 ${formatHours(state.dailyHours)}로 8시간을 초과하고 있어요. 상시 5인 이상 사업장이라면 8시간을 넘긴 시간은 연장근로 가산수당 대상이 될 수 있어요.`;
            extraQuestion = "사업장이 5인 이상인지 확인해 보시고, 8시간 초과 근무분에 대해 추가 수당이 지급되는지 급여명세서를 살펴보세요.";
          } else if (isSmallBiz) {
            // 5인 미만 사업장: 근로기준법 제56조(50% 가산수당) 제외, 단 일한 시간 기본시급(100%)은 필수
            if (noList.length > 0 || unknownList.length > 0) {
              status = "warn";
              summary = "5인 미만 사업장은 1.5배 가산수당 의무는 없지만, 일한 시간의 기본 시급은 꼭 받아야 해요.";
              reason = `상시 5인 미만 사업장은 근로기준법 제56조(50% 가산수당)가 적용되지 않아 1.5배 수당 지급 의무는 없어요. 하지만 연장·야간·휴일에 실제로 일한 시간에 대한 기본 시급(1배)은 반드시 지급되어야 해요.`;
              extraQuestion = `선택하신 항목(${[...noList, ...unknownList].join(", ")})과 관련해 1.5배 가산이 없는 것을 넘어 일한 시간의 기본 시급조차 못 받고 있지는 않은지 확인해 보세요.`;
            } else {
              status = "good";
              summary = "5인 미만 사업장 기준에 맞게 수당이 지급되고 있어요.";
              reason = "상시 5인 미만 사업장은 법정 50% 가산수당 의무 대상은 아니지만, 현재 해당 수당을 받고 계시므로 양호한 상태예요.";
            }
          } else if (isLargeBiz) {
            if (noList.length > 0) {
              status = "danger";
              summary = `5인 이상 사업장인데 ${noList.join(", ")}을 지급받지 못하고 있어요.`;
              reason = `상시 5인 이상 사업장에서는 연장(1일 8시간·주 40시간 초과), 야간(22:00~06:00), 휴일근로 시 통상임금의 50%를 가산해 총 1.5배를 지급해야 해요. ${noList.join(", ")} 미지급 가능성이 있어요.`;
              extraQuestion = "실제로 연장·야간·휴일에 일한 시간 기록을 모아두시면 아래 계산기에서 미지급 예상 가산수당을 계산해 볼 수 있어요.";
            } else if (unknownList.length > 0) {
              status = "warn";
              summary = `5인 이상 사업장이므로 ${unknownList.join(", ")} 지급 여부를 확인해 주세요.`;
              reason = `상시 5인 이상 사업장에서는 연장·야간·휴일근로에 대해 1.5배 가산수당이 지급되어야 해요. 급여명세서에서 기본급 외에 가산수당이 따로 계산되었는지 확인이 필요해요.`;
              extraQuestion = "급여명세서에 연장·야간·휴일수당 항목이 분리되어 계산되어 있는지 확인해 보세요.";
            } else {
              status = "good";
              summary = "해당하는 연장·야간·휴일근로수당을 잘 지급받고 있어요.";
              reason = "5인 이상 사업장 기준에 따라 해당하는 가산수당이 정상적으로 지급되고 있어요.";
            }
          } else {
            // 상시근로자 수 잘 모르겠어요
            if (noList.length > 0 || unknownList.length > 0) {
              status = "warn";
              summary = "사업장 규모(5인 이상 여부)에 따라 가산수당(1.5배) 지급 의무가 달라져요.";
              reason = `현재 사업장 상시근로자 수를 정확히 모르시는 상태예요. 전체 직원(아르바이트 포함, 사장님 제외)이 평소 5명 이상이라면 ${[...noList, ...unknownList].join(", ")}에 대해 50% 가산수당을 받을 수 있어요. 5명 미만이라도 일한 시간의 기본 시급(1배)은 꼭 받아야 해요.`;
              extraQuestion = "평소 함께 교대 근무하는 다른 알바생과 정직원을 모두 합쳤을 때 하루 평균 몇 명이 일하는지 세어보세요.";
            } else {
              status = "good";
              summary = "해당하는 수당을 받고 계신 것으로 확인돼요.";
              reason = "해당되는 연장·야간·휴일근로수당을 지급받고 있어요. 사업장 규모가 5인 이상이라면 1.5배 기준으로 계산되었는지도 한 번 체크해 보세요.";
            }
          }

          items.push({
            id: "addon_allowances",
            title: "연장·야간·휴일근로수당 지급 여부",
            status,
            summary,
            userVal: `규모:${state.companySize} / 연:${po}·야:${pn}·휴:${ph}`,
            lawVal: isSmallBiz ? "5인 미만: 기본급 1배 (가산 제외)" : "5인 이상: 50% 가산 (총 1.5배)",
            reason,
            right: "상시 5인 이상 사업장 근로자는 연장근로, 야간근로(22시~06시), 휴일근로 시 통상시급의 50%를 더한 1.5배 수당을 받을 권리가 있어요. 5인 미만이라도 일한 시간의 기본 시급(1배)은 반드시 받아야 해요.",
            lawRef: "근거: 근로기준법 제56조, 제11조 (5인 이상 사업장 가산수당 적용)",
            extraQuestion
          });
        }

        // 7) 퇴직금 지급 대상 여부
        {
          const weeklyOk = state.weeklyHours >= 15;
          const periodOk = state.workPeriod === "1년 이상";
          let status = "na";
          let summary = "";
          let reason = "";
          let extraQuestion = "";

          if (!weeklyOk) {
            status = "na";
            summary = "주 소정근로시간이 15시간 미만이라 법정 퇴직금 대상이 아니에요.";
            reason = `퇴직금은 1주 소정근로시간이 15시간 이상이고 계속근로기간이 1년 이상일 때 발생해요. 현재 주 ${formatHours(state.weeklyHours)} 근무로 대상에 해당하지 않아요.`;
          } else if (periodOk) {
            status = "good";
            summary = "법정 퇴직금 지급 대상에 해당해요! (주 15시간↑ & 1년↑)";
            reason = `1주 소정근로시간이 ${formatHours(state.weeklyHours)}(15시간 이상)이고 계속 근무 기간이 1년 이상이므로, 5인 미만 사업장이라도 퇴직 시 법정 퇴직금을 받을 수 있는 대상이에요.`;
            extraQuestion = "만약 퇴사하게 된다면 퇴사일로부터 14일 이내에 퇴직금이 지급되어야 해요. 아래 계산기에서 예상 퇴직금도 미리 확인해 보세요!";
          } else {
            status = "na";
            summary = "현재 근무 기간이 1년 미만이라 아직 퇴직금 발생 요건을 채우는 중이에요.";
            reason = `현재 주 ${formatHours(state.weeklyHours)}으로 주 15시간 조건은 충족하지만, 근무 기간(${state.workPeriod})이 아직 1년 미만이어서 퇴직금 지급 대상 전 단계예요. 계속 일해 1년을 채우면 퇴직금 대상이 돼요!`;
          }

          items.push({
            id: "severance",
            title: "퇴직금 지급 대상 여부",
            status,
            summary,
            userVal: `${state.workPeriod} · 주 ${formatHours(state.weeklyHours)}`,
            lawVal: "계속근로 1년↑ & 주 15시간↑",
            reason,
            right: "아르바이트생이라도 같은 사업장에서 주 15시간 이상씩 1년 이상 계속 일했다면, 5인 미만 사업장 여부와 상관없이 퇴직 시 퇴직금을 받을 권리가 있어요.",
            lawRef: "근거: 근로자퇴직급여 보장법 제4조, 제8조 (5인 미만 포함 모든 사업장 적용)",
            extraQuestion
          });
        }

        return items;
      }

      /* --------------------------------------------------------
         7. 임금·수당 계산 및 추가 수령 가능액 계산
         -------------------------------------------------------- */
      function calculatePaySummary() {
        const wage = state.hourlyWage;
        const wHours = state.weeklyHours;
        const weeklyBase = wage * wHours;
        const weeklyHolidayHours = wHours >= 15 ? (wHours / 40) * 8 : 0;
        const weeklyHolidayPay = weeklyHolidayHours * wage;
        const weeklyTotal = weeklyBase + weeklyHolidayPay;

        const monthlyBase = weeklyBase * WEEKS_PER_MONTH;
        const monthlyTotal = weeklyTotal * WEEKS_PER_MONTH;

        return {
          wage,
          wHours,
          weeklyBase,
          weeklyHolidayHours,
          weeklyHolidayPay,
          weeklyTotal,
          monthlyBase,
          monthlyTotal
        };
      }

      function computeExtraClaimInfo(diagItems) {
        const pay = calculatePaySummary();
        const needsMinWageDiff = state.hourlyWage < MIN_WAGE_2026;
        const needsWeeklyHoliday =
          state.weeklyHours >= 15 &&
          (state.payWeekly === "아니오" || state.payWeekly === "잘 모르겠어요");

        const addonStatusItem = diagItems.find((d) => d.id === "addon_allowances");
        const needsAddonCalc =
          state.companySize !== "5인 미만" &&
          (state.payOvertime === "아니오" ||
            state.payOvertime === "잘 모르겠어요" ||
            state.payNight === "아니오" ||
            state.payNight === "잘 모르겠어요" ||
            state.payHoliday === "아니오" ||
            state.payHoliday === "잘 모르겠어요");

        const eligibleSeverance =
          state.weeklyHours >= 15 && state.workPeriod === "1년 이상";

        return {
          pay,
          needsMinWageDiff,
          needsWeeklyHoliday,
          needsAddonCalc,
          eligibleSeverance,
          hasAnyExtra:
            needsMinWageDiff ||
            needsWeeklyHoliday ||
            needsAddonCalc ||
            eligibleSeverance
        };
      }

      function updateExtraCalcDisplay(info) {
        const outEl = $("#extra-calc-result-area");
        if (!outEl) return;

        const weeks = Math.max(0, Number(extraCalcInputs.weeksWorked) || 0);
        const ot = Math.max(0, Number(extraCalcInputs.overtimeHours) || 0);
        const nt = Math.max(0, Number(extraCalcInputs.nightHours) || 0);
        const hl = Math.max(0, Number(extraCalcInputs.holidayHours) || 0);
        const months = Math.max(12, Number(extraCalcInputs.tenureMonths) || 12);

        const baseWage = Math.max(state.hourlyWage, MIN_WAGE_2026);
        const lines = [];
        let totalClaim = 0;

        if (info.needsMinWageDiff) {
          const diffPerHour = MIN_WAGE_2026 - state.hourlyWage;
          const weeklyShort = diffPerHour * state.weeklyHours;
          const periodShort = weeklyShort * (weeks > 0 ? weeks : 4.345);
          totalClaim += periodShort;
          lines.push(
            `• 최저임금 미달 차액 (${weeks > 0 ? weeks + "주" : "월 평균"} 기준): <strong>${formatNumber(periodShort)}원</strong> (${formatNumber(diffPerHour)}원 × ${state.weeklyHours}시간 × ${weeks > 0 ? weeks : "4.345"}주)`
          );
        }

        if (info.needsWeeklyHoliday) {
          // 최저임금 미달 시 법정 최저시급 기준으로 주휴수당 산정하는 것이 정확
          const holidayPerWeek = info.pay.weeklyHolidayHours * baseWage;
          const holidayTotal = holidayPerWeek * weeks;
          totalClaim += holidayTotal;
          lines.push(
            `• 예상 미지급 주휴수당 (${weeks}주 개근 기준): <strong>${formatNumber(holidayTotal)}원</strong> (1주 ${info.pay.weeklyHolidayHours.toFixed(1)}시간분 × ${formatNumber(baseWage)}원 × ${weeks}주)`
          );
        }

        if (info.needsAddonCalc) {
          const sumAddonHours = ot + nt + hl;
          const multiplier = extraCalcInputs.basePaidMode === "missing_all" ? 1.5 : 0.5;
          const addonAmount = sumAddonHours * baseWage * multiplier;
          totalClaim += addonAmount;
          lines.push(
            `• 예상 연장·야간·휴일수당 (${sumAddonHours}시간 × ${multiplier}배): <strong>${formatNumber(addonAmount)}원</strong>`
          );
        }

        let severanceAmount = 0;
        if (info.eligibleSeverance) {
          // 간이 퇴직금: 1주 평균임금(주휴 포함) * (30일/7일) * (근속개월 / 12)
          const weeklyWithHoliday = (state.weeklyHours + info.pay.weeklyHolidayHours) * baseWage;
          const monthlyAvg = weeklyWithHoliday * WEEKS_PER_MONTH;
          severanceAmount = monthlyAvg * (months / 12);
          lines.push(
            `• 예상 법정 퇴직금 (${months}개월 계속근무 기준, 퇴직 시 수령): <strong>약 ${formatNumber(severanceAmount)}원</strong>`
          );
        }

        const claimNowOnly = totalClaim;
        outEl.innerHTML = `
          <div style="font-size:12.5px; color:var(--text-secondary); font-weight:700;">입력하신 조건 기준 예상 추가 수령액</div>
          <div class="extra-result-total">${formatNumber(claimNowOnly)}원 ${info.eligibleSeverance ? `<span style="font-size:13px; font-weight:700; color:var(--text-secondary);">+ 예상 퇴직금 약 ${formatNumber(severanceAmount)}원</span>` : ""}</div>
          <div style="font-size:12px; color:var(--text-secondary); line-height:1.6; margin-top:6px;">
            ${lines.join("<br>")}
          </div>
          <div style="font-size:11.5px; color:var(--text-muted); margin-top:8px;">
            ※ 세금·4대보험 공제 전 세전 예상치이며, 실제 근무일수·결근 여부·평균임금 산정 기간에 따라 달라질 수 있어요.
          </div>
        `;
      }

      /* --------------------------------------------------------
         8. 결과 화면 전체 렌더링
         -------------------------------------------------------- */
      function renderResultView() {
        const items = buildDiagnostics();
        const counts = {
          good: items.filter((i) => i.status === "good").length,
          warn: items.filter((i) => i.status === "warn").length,
          danger: items.filter((i) => i.status === "danger").length,
          na: items.filter((i) => i.status === "na").length
        };

        const activeCount = items.length - counts.na;
        const scoreRatio = activeCount > 0 ? Math.round((counts.good / activeCount) * 100) : 100;

        // 맞춤형 전체 메시지
        let badgeStyle = "background: var(--good-bg); color: var(--good-text);";
        let badgeText = "전반적으로 양호해요";
        let headline = "전반적인 근로환경이 잘 지켜지고 있어요!";
        let friendlyMsg =
          "입력해 주신 내용을 바탕으로 살펴보니, 기본적인 노동권이 대체로 잘 보장되고 있어요. 앞으로도 급여명세서와 출퇴근 기록을 가볍게 챙겨두시면 더욱 든든해요.";

        if (counts.danger > 0) {
          badgeStyle = "background: var(--danger-bg); color: var(--danger-text);";
          badgeText = `주의 항목 ${counts.danger}건 발견`;
          headline = "꼭 확인하고 챙겨야 할 권리가 보여요!";
          friendlyMsg = `너무 걱정하지 마세요! 점검 결과 ${counts.danger}개 항목에서 노동권 침해 가능성이 발견되었어요. 아래에서 왜 그런지 쉽게 설명해 드리고, 당장 따라 할 수 있는 차분한 대응 방법까지 단계별로 안내해 드릴게요.`;
        } else if (counts.warn > 0) {
          badgeStyle = "background: var(--warn-bg); color: var(--warn-text);";
          badgeText = `추가 확인 ${counts.warn}건 필요`;
          headline = "몇 가지만 더 확인하면 안심할 수 있어요!";
          friendlyMsg = `명확한 위반 징후는 크지 않지만, ${counts.warn}개 항목은 정보가 조금 부족해 확인이 필요해요. 아래 카드의 확인 질문을 따라가며 내 권리를 꼼꼼히 체크해 보세요.`;
        }

        // 도넛 그래프 SVG 계산 (반지름 38, 둘레 2*PI*38 ≈ 238.76)
        const r = 38;
        const circ = 2 * Math.PI * r;
        const total = items.length;
        const segments = [
          { count: counts.good, color: "#10b981" },
          { count: counts.warn, color: "#f59e0b" },
          { count: counts.danger, color: "#ef4444" },
          { count: counts.na, color: "#cbd5e1" }
        ];
        let offsetAccum = 0;
        const donutCircles = segments
          .filter((s) => s.count > 0)
          .map((s) => {
            const dash = (s.count / total) * circ;
            const el = `<circle cx="48" cy="48" r="${r}" fill="none" stroke="${s.color}" stroke-width="11" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offsetAccum}" stroke-linecap="butt"/>`;
            offsetAccum += dash;
            return el;
          })
          .join("");

        const pay = calculatePaySummary();
        const extraInfo = computeExtraClaimInfo(items);
        const maxWageBar = Math.max(pay.wage, MIN_WAGE_2026);
        const userWagePct = Math.round((pay.wage / maxWageBar) * 100);
        const minWagePct = Math.round((MIN_WAGE_2026 / maxWageBar) * 100);

        // 맞춤형 대응 가이드 생성
        const dangerItems = items.filter((i) => i.status === "danger");
        const warnItems = items.filter((i) => i.status === "warn");
        const focusItems = [...dangerItems, ...warnItems];

        const evidenceSet = new Set([
          "근로계약서 또는 알바 채용공고 화면 캡처",
          "실제 출퇴근 기록(근무표, 타임카드, 교통카드 내역)",
          "급여 입금 통장 거래내역 및 급여명세서"
        ]);
        if (focusItems.some((i) => ["contract", "wage_stub", "break_time", "weekly_holiday"].includes(i.id))) {
          evidenceSet.add("사장님(관리자)과 나눈 카카오톡·문자·통화 내역");
        }
        if (focusItems.some((i) => i.id === "break_time")) {
          evidenceSet.add("휴게시간 중 업무 지시·근무 사실 메모");
        }

        const specificSteps = [];
        if (dangerItems.length > 0 || warnItems.length > 0) {
          specificSteps.push({
            title: "1단계 · 조용히 증거 자료부터 모아두기",
            desc: `문제가 제기될 수 있는 항목(${focusItems.map((i) => i.title).slice(0, 3).join(", ")})을 중심으로 출퇴근 시간과 입금 내역, 카톡 대화 등을 날짜별로 캡처·메모해 두세요.`
          });
          specificSteps.push({
            title: "2단계 · 전문 기관에 먼저 무료 상담받기",
            desc: "혼자 고민하거나 바로 다투기 전에 고용노동부(1350)나 청소년·청년근로권익센터(1644-3119)에 내 상황을 물어보면, 법적으로 받을 수 있는 금액과 말 꺼내는 방법을 친절히 알려줘요."
          });
          specificSteps.push({
            title: "3단계 · 사업주에게 정중하게 확인·요청하기",
            desc: "단순 착오인 경우도 많아요. '혹시 이번 달 급여 내역서 확인 부탁드려요' 또는 '주휴수당/근로계약서 부분이 궁금해서요'처럼 문자나 카톡으로 기록이 남게 정중히 요청해 보세요."
          });
          specificSteps.push({
            title: "4단계 · 해결되지 않으면 고용노동부 진정(신고)하기",
            desc: "대화로 해결되지 않거나 퇴사 후에도 밀린 임금·수당이 있다면 '고용노동부 민원마당' 온라인 또는 관할 고용노동지청 방문을 통해 무료로 권리구제(진정)를 신청할 수 있어요."
          });
        } else {
          specificSteps.push({
            title: "1단계 · 계약서와 급여명세서 보관 습관 들이기",
            desc: "현재 근로조건이 아주 양호해요! 매달 받는 급여명세서와 근로계약서 사본을 휴대폰 폴더에 저장해 두면 나중에 경력 증빙이나 정산 확인 시 큰 도움이 돼요."
          });
          specificSteps.push({
            title: "2단계 · 근무시간·시급 변경 시 재작성 확인하기",
            desc: "근무 요일, 시간, 시급이 바뀌면 근로계약서도 새로 쓰거나 변경 내용을 문자·카톡으로 남겨두는 것이 좋아요."
          });
        }

        // 카드 HTML
        const diagCardsHtml = items
          .map((item, idx) => {
            const meta = STATUS_META[item.status];
            const shouldOpen = idx === 0 || item.status === "danger";
            return `
              <article class="diag-card status-${meta.className} ${shouldOpen ? "open" : ""}" data-diag-id="${item.id}">
                <button type="button" class="diag-header" aria-expanded="${shouldOpen ? "true" : "false"}">
                  <div class="diag-header-left">
                    <div class="diag-status-row">
                      <span class="status-pill ${meta.className}">${meta.icon} ${meta.label}</span>
                      <span class="diag-title">${escapeHtml(item.title)}</span>
                    </div>
                    <div class="diag-summary">${escapeHtml(item.summary)}</div>
                  </div>
                  <span class="diag-chevron" aria-hidden="true">▾</span>
                </button>
                <div class="diag-body">
                  <div class="compare-grid">
                    <div class="compare-box">
                      <div class="cb-label">나의 입력 조건</div>
                      <div class="cb-val">${escapeHtml(item.userVal)}</div>
                    </div>
                    <div class="compare-box">
                      <div class="cb-label">법적 기준</div>
                      <div class="cb-val">${escapeHtml(item.lawVal)}</div>
                    </div>
                  </div>
                  <div class="detail-block">
                    <strong>왜 이런 결과가 나왔나요?</strong>
                    <span>${escapeHtml(item.reason)}</span>
                  </div>
                  <div class="detail-block">
                    <strong>보장받아야 할 나의 권리</strong>
                    <span>${escapeHtml(item.right)}</span>
                  </div>
                  ${
                    item.extraQuestion
                      ? `<div class="extra-question-box"><strong>💬 추가 확인 포인트</strong><br>${escapeHtml(item.extraQuestion)}</div>`
                      : ""
                  }
                  <span class="law-tag">${escapeHtml(item.lawRef)}</span>
                </div>
              </article>
            `;
          })
          .join("");

        // 추가 수당 입력기 HTML
        let extraCalcHtml = "";
        if (extraInfo.hasAnyExtra) {
          extraCalcHtml = `
            <div class="extra-calc-box">
              <h4>🧮 추가로 받을 수 있는 예상 임금·수당 계산기</h4>
              <p style="font-size:12.5px; color:var(--text-secondary); word-break:keep-all;">
                앞에서 입력하신 시급(${formatNumber(state.hourlyWage)}원)과 근로시간은 그대로 반영했어요. 해당되는 숫자만 간단히 입력해 보세요!
              </p>
              <div class="extra-input-row">
                ${
                  extraInfo.needsMinWageDiff || extraInfo.needsWeeklyHoliday
                    ? `
                    <div class="mini-field">
                      <label for="calc-weeks">개근하며 근무한 기간은 대략 몇 주인가요?</label>
                      <input type="number" id="calc-weeks" min="1" max="260" value="${extraCalcInputs.weeksWorked}">
                    </div>
                  `
                    : ""
                }
                ${
                  extraInfo.needsAddonCalc
                    ? `
                    <div class="mini-field">
                      <label for="calc-addon-mode">연장·야간·휴일근로 임금을 어떤 형태로 못 받았나요?</label>
                      <select id="calc-addon-mode">
                        <option value="missing_addon" ${extraCalcInputs.basePaidMode === "missing_addon" ? "selected" : ""}>기본 시급(1배)은 받았는데 50% 가산수당(0.5배)만 못 받았어요</option>
                        <option value="missing_all" ${extraCalcInputs.basePaidMode === "missing_all" ? "selected" : ""}>해당 시간 임금을 아예 못 받았어요 (1.5배 전체)</option>
                      </select>
                    </div>
                    <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px;">
                      <div class="mini-field">
                        <label for="calc-ot">연장(시간)</label>
                        <input type="number" id="calc-ot" min="0" step="0.5" value="${extraCalcInputs.overtimeHours}">
                      </div>
                      <div class="mini-field">
                        <label for="calc-nt">야간(시간)</label>
                        <input type="number" id="calc-nt" min="0" step="0.5" value="${extraCalcInputs.nightHours}">
                      </div>
                      <div class="mini-field">
                        <label for="calc-hl">휴일(시간)</label>
                        <input type="number" id="calc-hl" min="0" step="0.5" value="${extraCalcInputs.holidayHours}">
                      </div>
                    </div>
                  `
                    : ""
                }
                ${
                  extraInfo.eligibleSeverance
                    ? `
                    <div class="mini-field">
                      <label for="calc-tenure">총 계속 근무 개월 수 (12개월 이상)</label>
                      <input type="number" id="calc-tenure" min="12" max="240" value="${extraCalcInputs.tenureMonths}">
                    </div>
                  `
                    : ""
                }
              </div>
              <div class="extra-result-box" id="extra-calc-result-area"></div>
            </div>
          `;
        } else {
          extraCalcHtml = `
            <div class="calc-note" style="margin-top: 12px;">
              ✅ 현재 입력하신 조건에서는 추가로 계산할 미지급 임금·수당 항목이 발견되지 않았어요.
            </div>
          `;
        }

        const root = $("#result-root");
        root.innerHTML = `
          <!-- 1. 전체 진단 요약 & 시각화 -->
          <section class="summary-hero-card" aria-label="전체 진단 요약">
            <div class="summary-top-row">
              <div class="donut-wrap">
                <svg viewBox="0 0 96 96" width="96" height="96" style="transform: rotate(-90deg);" aria-hidden="true">
                  <circle cx="48" cy="48" r="${r}" fill="none" stroke="#f1f5f9" stroke-width="11"/>
                  ${donutCircles}
                </svg>
                <div class="donut-center">
                  <strong>${scoreRatio}%</strong>
                  <span>보장률</span>
                </div>
              </div>
              <div class="summary-headline">
                <span class="summary-badge" style="${badgeStyle}">${badgeText}</span>
                <h2>${headline}</h2>
              </div>
            </div>

            <div class="summary-message">${friendlyMsg}</div>

            <div class="status-counts-grid">
              <div class="count-chip good"><span class="c-label">🟢 양호</span><span class="c-val">${counts.good}</span></div>
              <div class="count-chip warn"><span class="c-label">🟡 확인 필요</span><span class="c-val">${counts.warn}</span></div>
              <div class="count-chip danger"><span class="c-label">🔴 주의</span><span class="c-val">${counts.danger}</span></div>
              <div class="count-chip na"><span class="c-label">⚪ 해당 없음</span><span class="c-val">${counts.na}</span></div>
            </div>

            <div class="stacked-bar" aria-label="진단 항목 비율 막대">
              <div class="bar-seg" style="width:${(counts.good / total) * 100}%; background:#10b981;"></div>
              <div class="bar-seg" style="width:${(counts.warn / total) * 100}%; background:#f59e0b;"></div>
              <div class="bar-seg" style="width:${(counts.danger / total) * 100}%; background:#ef4444;"></div>
              <div class="bar-seg" style="width:${(counts.na / total) * 100}%; background:#cbd5e1;"></div>
            </div>
          </section>

          <!-- 2. 항목별 상세 진단 (접었다 펼치기) -->
          <div class="section-heading">
            <h3>1. 항목별 노동권 자가진단</h3>
            <span>터치해서 상세 보기</span>
          </div>
          <section class="diag-list" aria-label="항목별 진단 결과">
            ${diagCardsHtml}
          </section>

          <!-- 3. 맞춤형 임금 및 수당 분석 -->
          <div class="section-heading">
            <h3>2. 맞춤형 임금 및 수당 분석</h3>
            <span>2026 최저임금 기준</span>
          </div>
          <section class="result-panel" aria-label="임금 및 수당 분석">
            <div style="font-size:14.5px; font-weight:800;">시급 vs 2026년 법정 최저임금 비교</div>
            <div class="wage-compare-bar-wrap">
              <div class="wage-bar-row">
                <div class="wage-bar-label">
                  <span>나의 현재 시급</span>
                  <span style="color:${pay.wage < MIN_WAGE_2026 ? "var(--danger)" : "var(--primary)"}">${formatNumber(pay.wage)}원</span>
                </div>
                <div class="wage-track">
                  <div class="wage-fill" style="width:${userWagePct}%; background:${pay.wage < MIN_WAGE_2026 ? "#ef4444" : "#2563eb"};"></div>
                </div>
              </div>
              <div class="wage-bar-row" style="margin-bottom:0;">
                <div class="wage-bar-label">
                  <span>2026 법정 최저임금</span>
                  <span>${formatNumber(MIN_WAGE_2026)}원</span>
                </div>
                <div class="wage-track">
                  <div class="wage-fill" style="width:${minWagePct}%; background:#64748b;"></div>
                </div>
              </div>
            </div>

            <div class="pay-cards-grid">
              <div class="pay-card">
                <div class="p-label">예상 주급 (세전)</div>
                <div class="p-val">${formatNumber(pay.weeklyTotal)}원</div>
                <div class="p-sub">
                  ${
                    pay.weeklyHolidayPay > 0
                      ? `기본 ${formatNumber(pay.weeklyBase)} + 주휴 ${formatNumber(pay.weeklyHolidayPay)}원`
                      : `주 ${formatHours(pay.wHours)} 기본급 기준`
                  }
                </div>
              </div>
              <div class="pay-card">
                <div class="p-label">예상 월급 (세전)</div>
                <div class="p-val">${formatNumber(pay.monthlyTotal)}원</div>
                <div class="p-sub">월 평균 4.345주 환산</div>
              </div>
            </div>

            <div class="calc-note">
              <strong>📐 계산 방법 및 적용 기준</strong><br>
              • <strong>기본 주급</strong> = 시급(${formatNumber(pay.wage)}원) × 주 소정근로시간(${pay.wHours}시간) = ${formatNumber(pay.weeklyBase)}원<br>
              ${
                pay.weeklyHolidayPay > 0
                  ? `• <strong>주휴수당</strong> = (주 ${pay.wHours}시간 ÷ 40시간) × 8시간 × ${formatNumber(pay.wage)}원 = 주 ${formatNumber(pay.weeklyHolidayPay)}원 (1주 개근 시)<br>`
                  : `• <strong>주휴수당</strong> = 주 15시간 미만 근로로 법정 주휴수당 미발생<br>`
              }
              • <strong>예상 월급</strong> = 예상 주급(${formatNumber(pay.weeklyTotal)}원) × 4.345주(365일 ÷ 12개월 ÷ 7일)
            </div>

            <div class="allowance-guide-list">
              <div class="allowance-guide-item">
                <strong>📌 내가 받을 수 있는 법정수당 한눈에 보기</strong>
                • <strong>주휴수당</strong>: 주 15시간 이상 + 1주 개근 시 (5인 미만 포함)<br>
                • <strong>연장·야간·휴일 가산수당</strong>: 5인 이상 사업장에서 해당 근로 시 +50% 추가 (5인 미만은 기본 시급 100% 지급)<br>
                • <strong>퇴직금</strong>: 주 15시간 이상 + 계속근로 1년 이상 퇴직 시 (5인 미만 포함)
              </div>
            </div>

            ${extraCalcHtml}
          </section>

          <!-- 4. 맞춤형 대응 방법 및 상담기관 -->
          <div class="section-heading">
            <h3>3. 맞춤형 대응 방법 및 상담기관</h3>
            <span>무료 도움 받기</span>
          </div>
          <section class="result-panel" aria-label="대응 방법 및 신고기관">
            <div style="font-size:14.5px; font-weight:800;">
              ${dangerItems.length > 0 ? "🚨 지금 차분하게 이렇게 대응해 보세요" : "🛡️ 내 권리를 지키는 실천 가이드"}
            </div>
            <div class="step-list">
              ${specificSteps
                .map(
                  (st, i) => `
                  <div class="action-step">
                    <span class="action-step-num">${i + 1}</span>
                    <div class="action-step-text">
                      <strong>${escapeHtml(st.title)}</strong>
                      <p>${escapeHtml(st.desc)}</p>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>

            <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border);">
              <div style="font-size:13.5px; font-weight:800; margin-bottom:4px;">📂 미리 챙겨두면 좋은 증빙자료</div>
              <div class="evidence-chips">
                ${Array.from(evidenceSet)
                  .map((ev) => `<span class="evidence-chip">✓ ${escapeHtml(ev)}</span>`)
                  .join("")}
              </div>
            </div>

            <div style="margin-top:16px; padding-top:12px; border-top:1px solid var(--border);">
              <div style="font-size:14px; font-weight:800;">🏛️ 무료 상담 및 공식 신고기관</div>
              <div class="agency-list">
                ${AGENCIES.map(
                  (ag) => `
                  <div class="agency-card">
                    <div class="agency-top">
                      <span class="agency-name">${escapeHtml(ag.name)}</span>
                      <span class="agency-tel">${escapeHtml(ag.tel)}</span>
                    </div>
                    <p class="agency-desc">${escapeHtml(ag.desc)}</p>
                    <a href="${ag.url}" target="_blank" rel="noopener noreferrer" class="agency-link-btn">
                      <span>공식 홈페이지 바로가기</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                `
                ).join("")}
              </div>
            </div>
          </section>

          <!-- 적용 기준 및 출처 -->
          <section class="sources-card" aria-label="적용 기준 및 출처">
            <strong>📚 적용 기준 및 공식 출처 (2026년 기준)</strong>
            • 최저임금: 2026년 고용노동부 고시 최저임금(시급 10,320원, 주 40시간·월 209시간 기준 2,156,880원 / 최저임금법 제6조)<br>
            • 근로조건·임금·휴게·수당: 대한민국 근로기준법 제11조, 제17조, 제43조, 제48조, 제54조, 제55조, 제56조<br>
            • 퇴직금: 근로자퇴직급여 보장법 제4조, 제8조<br>
            ※ 본 결과는 입력하신 정보를 바탕으로 한 참고용 자가진단이며, 실제 법 위반 여부는 구체적인 근로계약 내용과 사실관계 확인을 통해 최종 판단됩니다.
          </section>

          <!-- 하단 액션 버튼 4종 -->
          <div class="result-actions-stack">
            <button type="button" id="btn-open-quiz" class="btn btn-quiz">
              <span>노동권 상식 퀴즈 풀기</span>
            </button>
            <button type="button" id="btn-edit-info" class="btn btn-primary">
              <span>근로정보 수정하기</span>
            </button>
            <button type="button" id="btn-retry-all" class="btn btn-secondary">
              <span>다시 진단하기 🔄️</span>
            </button>
            <button type="button" id="btn-res-home-bottom" class="btn btn-subtle">
              <span>메인 화면으로 돌아가기</span>
            </button>
          </div>
        `;

        // 아코디언 토글 이벤트 바인딩
        $$(".diag-header", root).forEach((hdr) => {
          hdr.addEventListener("click", () => {
            const card = hdr.closest(".diag-card");
            const isOpen = card.classList.toggle("open");
            hdr.setAttribute("aria-expanded", isOpen ? "true" : "false");
          });
        });

        // 추가 수당 계산기 실시간 바인딩
        if (extraInfo.hasAnyExtra) {
          updateExtraCalcDisplay(extraInfo);

          const weeksEl = $("#calc-weeks");
          if (weeksEl) {
            weeksEl.addEventListener("input", () => {
              extraCalcInputs.weeksWorked = weeksEl.value;
              updateExtraCalcDisplay(extraInfo);
            });
          }
          const modeEl = $("#calc-addon-mode");
          if (modeEl) {
            modeEl.addEventListener("change", () => {
              extraCalcInputs.basePaidMode = modeEl.value;
              updateExtraCalcDisplay(extraInfo);
            });
          }
          const otEl = $("#calc-ot");
          if (otEl) {
            otEl.addEventListener("input", () => {
              extraCalcInputs.overtimeHours = otEl.value;
              updateExtraCalcDisplay(extraInfo);
            });
          }
          const ntEl = $("#calc-nt");
          if (ntEl) {
            ntEl.addEventListener("input", () => {
              extraCalcInputs.nightHours = ntEl.value;
              updateExtraCalcDisplay(extraInfo);
            });
          }
          const hlEl = $("#calc-hl");
          if (hlEl) {
            hlEl.addEventListener("input", () => {
              extraCalcInputs.holidayHours = hlEl.value;
              updateExtraCalcDisplay(extraInfo);
            });
          }
          const tenureEl = $("#calc-tenure");
          if (tenureEl) {
            tenureEl.addEventListener("input", () => {
              extraCalcInputs.tenureMonths = tenureEl.value;
              updateExtraCalcDisplay(extraInfo);
            });
          }
        }

        // 하단 버튼 이벤트 바인딩
        $("#btn-open-quiz").addEventListener("click", openQuizModal);
        $("#btn-edit-info").addEventListener("click", () => {
          syncFormDOMFromState();
          switchView("form");
        });
        $("#btn-retry-all").addEventListener("click", () => {
          state = createInitialState();
          syncFormDOMFromState();
          switchView("form");
          showToast("입력 내용을 초기화했어요. 새로 점검해 보세요!");
        });
        $("#btn-res-home-bottom").addEventListener("click", () => {
          switchView("intro");
        });
      }

      /* --------------------------------------------------------
         9. 노동권 상식 퀴즈 모달 로직
         -------------------------------------------------------- */
      let quizIdx = 0;
      let quizScore = 0;
      let quizAnswered = false;

      function openQuizModal() {
        quizIdx = 0;
        quizScore = 0;
        quizAnswered = false;
        renderQuizStep();
        $("#quiz-modal").classList.add("open");
      }

      function closeQuizModal() {
        $("#quiz-modal").classList.remove("open");
      }

      function renderQuizStep() {
        const body = $("#quiz-body");
        if (quizIdx >= QUIZ_QUESTIONS.length) {
          $("#quiz-step-badge").textContent = "퀴즈 완료!";
          body.innerHTML = `
            <div style="text-align:center; padding: 12px 0;">
              <div style="font-size:40px; margin-bottom:8px;">🎉</div>
              <h4 style="font-size:20px; font-weight:800; margin-bottom:6px;">총 ${QUIZ_QUESTIONS.length}문제 중 ${quizScore}문제 정답!</h4>
              <p style="font-size:13.5px; color:var(--text-secondary); margin-bottom:18px; word-break:keep-all;">
                ${
                  quizScore >= 4
                    ? "대단해요! 아르바이트·청년 근로자의 핵심 노동권을 아주 잘 알고 계시네요."
                    : "수고하셨어요! 오늘 알아둔 핵심 노동권만 기억해도 현장에서 큰 힘이 될 거예요."
                }
              </p>
              <div style="display:flex; flex-direction:column; gap:8px;">
                <button type="button" class="btn btn-primary" id="btn-quiz-restart">다시 풀어보기</button>
                <button type="button" class="btn btn-secondary" id="btn-quiz-done">결과 화면으로 돌아가기</button>
              </div>
            </div>
          `;
          $("#btn-quiz-restart").addEventListener("click", openQuizModal);
          $("#btn-quiz-done").addEventListener("click", closeQuizModal);
          return;
        }

        const q = QUIZ_QUESTIONS[quizIdx];
        $("#quiz-step-badge").textContent = `퀴즈 ${quizIdx + 1} / ${QUIZ_QUESTIONS.length}`;
        quizAnswered = false;

        body.innerHTML = `
          <div class="quiz-q">${escapeHtml(q.q)}</div>
          <div class="quiz-options">
            ${q.options
              .map(
                (opt, i) =>
                  `<button type="button" class="quiz-opt-btn" data-opt="${i}">${escapeHtml(opt)}</button>`
              )
              .join("")}
          </div>
          <div id="quiz-feedback-area"></div>
        `;

        $$(".quiz-opt-btn", body).forEach((btn) => {
          btn.addEventListener("click", () => {
            if (quizAnswered) return;
            quizAnswered = true;
            const picked = parseInt(btn.dataset.opt, 10);
            if (picked === q.answer) quizScore += 1;

            $$(".quiz-opt-btn", body).forEach((b) => {
              const i = parseInt(b.dataset.opt, 10);
              if (i === q.answer) b.classList.add("correct");
              else if (i === picked) b.classList.add("wrong");
            });

            $("#quiz-feedback-area").innerHTML = `
              <div class="quiz-explain">
                <strong>${picked === q.answer ? "✅ 정답이에요!" : "💡 아쉽지만 오답이에요!"}</strong><br>
                ${escapeHtml(q.explain)}
              </div>
              <button type="button" class="btn btn-primary" id="btn-quiz-next" style="margin-top:12px;">
                ${quizIdx + 1 < QUIZ_QUESTIONS.length ? "다음 문제 →" : "점수 확인하기 →"}
              </button>
            `;
            $("#btn-quiz-next").addEventListener("click", () => {
              quizIdx += 1;
              renderQuizStep();
            });
          });
        });
      }

      /* --------------------------------------------------------
         10. 초기화 & 전역 내비게이션 연결
         -------------------------------------------------------- */
      function init() {
        bindFormEvents();
        syncFormDOMFromState();

        $("#btn-go-form").addEventListener("click", () => {
          switchView("form");
        });

        $("#btn-form-home").addEventListener("click", () => {
          switchView("intro");
        });

        $("#btn-form-back-bottom").addEventListener("click", () => {
          switchView("intro");
        });

        $("#btn-submit-diagnosis").addEventListener("click", () => {
          if (!validateForm()) return;
          renderResultView();
          switchView("result");
        });

        $("#btn-res-edit-top").addEventListener("click", () => {
          syncFormDOMFromState();
          switchView("form");
        });

        $("#btn-res-home-top").addEventListener("click", () => {
          switchView("intro");
        });

        $("#btn-close-quiz").addEventListener("click", closeQuizModal);
        $("#quiz-modal").addEventListener("click", (e) => {
          if (e.target === $("#quiz-modal")) closeQuizModal();
        });
      }

      document.addEventListener("DOMContentLoaded", init);
    })();
  