macro_rules! create_trigger_fn {
    ($event:expr, $name: tt) => {
        #[instrument(skip(scheduler_context))]
        async fn $name(_tick: Tick<Local>, scheduler_context: Data<SchedulerContext>) {
            tracing::info!("triggered event {}", stringify!($name));
            if let Err(e) = send_event(
                $event,
                &scheduler_context.settings,
                &scheduler_context.http_client,
            )
            .await
            {
                tracing::error!("error creating event: {e}")
            };
        }
    };
}

macro_rules! create_worker {
    ($cron_schedule:tt, $name: ident, $context: expr) => {{
        let schedule = Schedule::from_str($cron_schedule)?;
        let context = $context.clone();
        move |_restarts: usize| {
            WorkerBuilder::new(stringify!($name))
                .backend(CronScheduler::new(schedule.clone()).with_timezone(Local))
                .enable_tracing()
                .layer(LoadShedLayer::new())
                .rate_limit(1, Duration::from_secs(10))
                .data(context.clone())
                .build($name)
        }
    }};
}
