use ::api::CreateEvent;
use apalis::prelude::*;
use apalis_cron::CronScheduler;
use apalis_cron::Tick;
use cron::Schedule;
use chrono::Local;
use context::SchedulerContext;
use event::send_event;
use std::str::FromStr;
use std::time::Duration;
use tower::load_shed::LoadShedLayer;
use tracing::instrument;

mod context;
mod event;
#[macro_use]
mod macros;
mod settings;

create_trigger_fn!(
    CreateEvent {
        event: ::api::Event::Refresh {},
        delay: Duration::from_secs(5),
    },
    trigger_refresh
);

create_trigger_fn!(
    CreateEvent {
        event: ::api::Event::UnlockAllAccounts {},
        delay: Duration::from_secs(5),
    },
    trigger_account_unlock
);

create_trigger_fn!(
    CreateEvent {
        event: ::api::Event::CategoriseOffers {},
        delay: Duration::from_secs(5),
    },
    trigger_categorise_offers
);

create_trigger_fn!(
    CreateEvent {
        event: ::api::Event::GenerateRecommendations {},
        delay: Duration::from_secs(5),
    },
    trigger_generate_recommendations
);

create_trigger_fn!(
    CreateEvent {
        event: ::api::Event::CreateAccount {},
        delay: Duration::from_secs(5),
    },
    trigger_create_account
);

create_trigger_fn!(
    CreateEvent {
        event: ::api::Event::ActivateAccount {},
        delay: Duration::from_secs(5),
    },
    trigger_activate_account
);

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    base::tracing::init("scheduler");

    let context = SchedulerContext::default();

    let refresh_worker = create_worker!("0 */2 * * * *", trigger_refresh, context);
    let account_unlock_worker = create_worker!("0 0 0 * * *", trigger_account_unlock, context);
    let categorise_offers_worker =
        create_worker!("0 0 0 * * *", trigger_categorise_offers, context);
    let generate_recommendations_worker =
        create_worker!("0 0 * * * *", trigger_generate_recommendations, context);
    let _create_account_worker =
        create_worker!("0 */15 * * * *", trigger_create_account, context);
    let _activate_account_worker =
        create_worker!("0 */5 * * * *", trigger_activate_account, context);

    tracing::info!("scheduler started");
    Monitor::new()
        .register(refresh_worker)
        .register(account_unlock_worker)
        .register(categorise_offers_worker)
        .register(generate_recommendations_worker)
        // .register(create_account_worker)
        // .register(activate_account_worker)
        .run()
        .await
        .map_err(Into::into)
}
